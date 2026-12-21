-- 0010: confirmação de presença vira um serviço à parte (rodar DEPOIS da 0009).
-- O convite custa R$ 57,90 e a confirmação de presença pela Celebrio, mais
-- R$ 17,90 (decisão do Hugo em 21/dez). invites.rsvp_paid diz se o adicional foi
-- pago; payments.plan diz o que cada pagamento comprou: 'invite', 'invite_rsvp'
-- ou 'rsvp' (vazio = antes desta mudança, quando a confirmação vinha no preço).
-- Só o service_role (webhook do Mercado Pago, suporte) muda essas colunas.
-- Pode rodar mais de uma vez sem problema.

do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'invites' and column_name = 'rsvp_paid') then
    alter table public.invites add column rsvp_paid boolean not null default false;
    -- quem já publicou comprou com a confirmação incluída: continua com ela
    update public.invites set rsvp_paid = true where paid;
  end if;
end $$;

-- a função abaixo usa esta coluna da 0009: garante que existe mesmo se a 0009 não rodou
alter table public.invites add column if not exists published_email_at timestamptz;

alter table public.payments add column if not exists plan text;
alter table public.payments drop constraint if exists payments_plan_check;
alter table public.payments add constraint payments_plan_check check (plan is null or plan in ('invite', 'invite_rsvp', 'rsvp'));

-- ---------- o cliente nunca marca o adicional como pago ----------
create or replace function public.protect_invite_fields()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.paid := false;
      new.paid_at := null;
      new.owner_id := auth.uid();
      new.published_email_at := null;
      new.rsvp_paid := false;
    else
      new.paid := old.paid;
      new.paid_at := old.paid_at;
      new.owner_id := old.owner_id;
      new.slug := old.slug;
      new.published_email_at := old.published_email_at;
      new.rsvp_paid := old.rsvp_paid;
      if old.paid then
        new.template_id := old.template_id;
        new.category := old.category;
        new.content := coalesce(new.content, '{}'::jsonb)
          || jsonb_build_object(
               'names', coalesce(old.content -> 'names', '[]'::jsonb),
               'date', coalesce(old.content -> 'date', '""'::jsonb));
      end if;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

revoke execute on function public.protect_invite_fields() from public, anon, authenticated;

-- ---------- o convite do convidado sabe se a confirmação está ativa ----------
create or replace function public.public_invite(p_slug text, p_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  inv invites;
  g guests;
begin
  select * into inv from invites where slug = p_slug;
  if not found then return null; end if;
  if not inv.paid and not public.is_invite_member(inv.id) then
    return jsonb_build_object('invite', jsonb_build_object('id', inv.id, 'slug', inv.slug, 'paid', false,
      'content', '{}'::jsonb, 'languages', inv.languages, 'base_lang', inv.base_lang,
      'category', inv.category, 'template_id', inv.template_id), 'guest', null);
  end if;
  if p_token is not null then
    select * into g from guests where invite_id = inv.id and token = p_token;
  end if;
  return jsonb_build_object(
    'invite', jsonb_build_object(
      'id', inv.id, 'slug', inv.slug, 'category', inv.category, 'template_id', inv.template_id,
      'base_lang', inv.base_lang, 'languages', inv.languages, 'content', inv.content,
      'translations', inv.translations, 'open_link', inv.open_link, 'paid', inv.paid, 'rsvp_paid', inv.rsvp_paid,
      'show_tables', inv.show_tables, 'tables', case when inv.show_tables then inv.tables else '[]'::jsonb end),
    'guest', case when g.id is null then null else to_jsonb(g) - 'phone' - 'sent_at' end
  );
end $$;

grant execute on function public.public_invite(text, text) to anon, authenticated;

-- ---------- sem o adicional, o servidor não aceita respostas ----------
create or replace function public.submit_rsvp(p_slug text, p_token text, p_response jsonb, p_label text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  inv invites;
  people jsonb;
begin
  -- até 20 respostas a cada 10 minutos por IP
  perform public.enforce_rate_limit('rsvp', 20, 600);
  select * into inv from invites where slug = p_slug;
  if not found or not inv.paid then raise exception 'invite-unavailable'; end if;
  -- a confirmação pela Celebrio é um adicional pago à parte
  if not inv.rsvp_paid then raise exception 'rsvp-unavailable'; end if;
  -- e até 300 a cada 10 minutos por convite, venham de onde vierem
  if not public.hit_rate_limit('invite:' || inv.id || ':rsvp', 300, 600) then
    raise exception 'rate-limited' using errcode = 'P0429';
  end if;
  if jsonb_typeof(p_response) <> 'object' or jsonb_typeof(p_response -> 'people') is distinct from 'array'
     or jsonb_array_length(p_response -> 'people') = 0
     or jsonb_array_length(p_response -> 'people') > 30 or length(p_response::text) > 20000
     or (p_response ? 'message' and jsonb_typeof(p_response -> 'message') not in ('string', 'null')) then
    raise exception 'invalid-response';
  end if;
  if p_token is not null then
    update guests set response = p_response where invite_id = inv.id and token = p_token;
    if not found then raise exception 'guest-not-found'; end if;
  elsif inv.open_link then
    if (select count(*) from guests where invite_id = inv.id and via_open_link) >= 1500 then
      raise exception 'too-many-responses';
    end if;
    select coalesce(jsonb_agg(jsonb_build_object(
             'name', left(coalesce(p ->> 'name', ''), 120),
             'kid', coalesce(p ->> 'kid', '') in ('true', 't', '1'))), '[]'::jsonb)
      into people from jsonb_array_elements(p_response -> 'people') p;
    insert into guests (invite_id, label, people, kids, via_open_link, response)
    values (inv.id, left(coalesce(p_label, ''), 200), people,
            exists (select 1 from jsonb_array_elements(people) x where (x ->> 'kid')::boolean), true, p_response);
  else
    raise exception 'token-required';
  end if;
end $$;

grant execute on function public.submit_rsvp(text, text, jsonb, text) to anon, authenticated;
