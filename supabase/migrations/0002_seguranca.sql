-- Celebrio: reforços de segurança (auditoria de 14/dez/2026)
-- Rode depois do 0001: SQL Editor › New query › cole este arquivo › Run.

-- ---------- limites de tamanho (evita abuso do banco) ----------
alter table public.invites
  add constraint invites_content_size check (pg_column_size(content) < 200000),
  add constraint invites_translations_size check (pg_column_size(translations) < 600000),
  add constraint invites_tables_size check (pg_column_size(tables) < 100000);
alter table public.guests
  add constraint guests_label_len check (length(label) <= 200),
  add constraint guests_response_size check (response is null or pg_column_size(response) < 25000);

-- ---------- pagamentos: um registro por pagamento do Mercado Pago ----------
-- (apaga repetidos antes, caso o webhook antigo já tenha gravado o mesmo aviso duas vezes)
delete from public.payments a using public.payments b
  where a.provider = b.provider and a.provider_id = b.provider_id and a.ctid < b.ctid;
create unique index if not exists payments_provider_id_uidx on public.payments (provider, provider_id);

-- ---------- funções internas não ficam expostas na API ----------
revoke execute on function public.protect_invite_fields() from public, anon, authenticated;
revoke execute on function public.add_owner_member() from public, anon, authenticated;

-- ---------- limite de requisições (anti-abuso) ----------
-- Contador por janela de tempo. A chave diz quem está sendo contado:
-- "ip:<endereço>:<ação>", "user:<id>:<ação>" ou "invite:<id>:<ação>".
create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);
alter table public.rate_limits enable row level security; -- sem regras: só funções internas e o servidor
revoke all on public.rate_limits from anon, authenticated;

-- IP de quem chamou (o Supabase repassa os cabeçalhos da requisição)
create or replace function public.client_ip()
returns text language sql stable as $$
  select coalesce(
    nullif(current_setting('request.headers', true)::json ->> 'cf-connecting-ip', ''),
    nullif(trim(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1)), ''),
    'desconhecido');
$$;

-- Soma 1 no contador e devolve false se passou do limite na janela atual.
create or replace function public.hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql volatile security definer set search_path = public as $$
declare
  win timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n integer;
begin
  insert into rate_limits as r (key, window_start, hits) values (left(p_key, 200), win, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into n;
  -- faxina de vez em quando (contadores com mais de 1 dia)
  if random() < 0.01 then delete from rate_limits where window_start < now() - interval '1 day'; end if;
  return n <= p_limit;
end $$;

-- Atalho para as funções públicas: barra pelo IP e erra com 'rate-limited'.
create or replace function public.enforce_rate_limit(p_action text, p_limit integer, p_window_seconds integer)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.hit_rate_limit('ip:' || public.client_ip() || ':' || p_action, p_limit, p_window_seconds) then
    raise exception 'rate-limited' using errcode = 'P0429';
  end if;
end $$;

revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.enforce_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.client_ip() from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;

-- ---------- confirmação de presença ----------
-- link aberto: no máximo 1500 respostas por convite (evita enxurrada de cadastros falsos)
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

-- ---------- fotos dos convidados ----------
-- a regra antiga consultava public.invites com as permissões do visitante
-- (que não enxerga convite nenhum), então nenhum envio passava. Esta função
-- confere, com permissão própria, se o convite está publicado e se ainda cabe
-- foto (até 2000 por convite).
-- fica no esquema "private", que a API do Supabase não expõe: ninguém chama direto
create schema if not exists private;
grant usage on schema private to anon, authenticated;
create or replace function private.guest_photo_upload_ok(p_folder text)
returns boolean language sql volatile security definer set search_path = public, storage as $$
  select exists (select 1 from invites i where i.id::text = p_folder and i.paid)
     and (select count(*) from storage.objects o
          where o.bucket_id = 'guest-photos' and (storage.foldername(o.name))[1] = p_folder) < 2000
     -- até 120 fotos a cada 10 minutos por convite
     and public.hit_rate_limit('invite:' || p_folder || ':upload', 120, 600);
$$;
revoke execute on function private.guest_photo_upload_ok(text) from public;
grant execute on function private.guest_photo_upload_ok(text) to anon, authenticated;

drop policy if exists guest_photos_insert on storage.objects;
create policy guest_photos_insert on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'guest-photos'
    and array_length(storage.foldername(name), 1) = 1
    and name ~* '\.(jpe?g|png|webp)$'
    and private.guest_photo_upload_ok((storage.foldername(name))[1])
  );

-- o endereço da foto não é mais aceito como veio do navegador: precisa ser o
-- endereço público do próprio arquivo enviado, e o arquivo precisa existir
create or replace function public.add_guest_photo(p_slug text, p_path text, p_url text, p_by text)
returns void language plpgsql security definer set search_path = public, storage as $$
declare inv_id uuid;
begin
  -- até 40 fotos a cada 10 minutos por IP
  perform public.enforce_rate_limit('photo', 40, 600);
  select id into inv_id from invites where slug = p_slug and paid;
  if inv_id is null
     or p_path !~ '^[0-9a-f-]{36}/[A-Za-z0-9-]{1,80}\.(jpg|jpeg|png|webp)$'
     or split_part(p_path, '/', 1) <> inv_id::text
     or p_url !~ '^https://[^/?#]+/storage/v1/object/public/guest-photos/'
     or right(p_url, length('/guest-photos/' || p_path)) <> '/guest-photos/' || p_path
     or not exists (select 1 from storage.objects o where o.bucket_id = 'guest-photos' and o.name = p_path)
     or exists (select 1 from photos where invite_id = inv_id and path = p_path) then
    raise exception 'invalid';
  end if;
  insert into photos (invite_id, path, url, by_name) values (inv_id, p_path, p_url, left(coalesce(p_by, ''), 80));
end $$;

-- quem vai enviar foto pergunta antes o id do convite: até 60 vezes a cada 10 minutos por IP
create or replace function public.photo_upload_target(p_slug text)
returns uuid language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.enforce_rate_limit('photo-target', 60, 600);
  return (select id from invites where slug = p_slug and paid);
end $$;
