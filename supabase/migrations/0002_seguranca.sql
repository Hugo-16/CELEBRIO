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
create unique index if not exists payments_provider_id_uidx on public.payments (provider, provider_id);

-- ---------- funções internas não ficam expostas na API ----------
revoke execute on function public.protect_invite_fields() from public, anon, authenticated;
revoke execute on function public.add_owner_member() from public, anon, authenticated;

-- ---------- confirmação de presença ----------
-- link aberto: no máximo 1500 respostas por convite (evita enxurrada de cadastros falsos)
create or replace function public.submit_rsvp(p_slug text, p_token text, p_response jsonb, p_label text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  inv invites;
  people jsonb;
begin
  select * into inv from invites where slug = p_slug;
  if not found or not inv.paid then raise exception 'invite-unavailable'; end if;
  if jsonb_typeof(p_response) <> 'object' or jsonb_typeof(p_response -> 'people') is distinct from 'array'
     or jsonb_array_length(p_response -> 'people') = 0
     or jsonb_array_length(p_response -> 'people') > 30 or length(p_response::text) > 20000 then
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
create or replace function public.guest_photo_upload_ok(p_folder text)
returns boolean language sql stable security definer set search_path = public, storage as $$
  select exists (select 1 from invites i where i.id::text = p_folder and i.paid)
     and (select count(*) from storage.objects o
          where o.bucket_id = 'guest-photos' and (storage.foldername(o.name))[1] = p_folder) < 2000;
$$;
grant execute on function public.guest_photo_upload_ok(text) to anon, authenticated;

drop policy if exists guest_photos_insert on storage.objects;
create policy guest_photos_insert on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'guest-photos'
    and array_length(storage.foldername(name), 1) = 1
    and name ~* '\.(jpe?g|png|webp)$'
    and public.guest_photo_upload_ok((storage.foldername(name))[1])
  );

-- o endereço da foto não é mais aceito como veio do navegador: precisa ser o
-- endereço público do próprio arquivo enviado, e o arquivo precisa existir
create or replace function public.add_guest_photo(p_slug text, p_path text, p_url text, p_by text)
returns void language plpgsql security definer set search_path = public, storage as $$
declare inv_id uuid;
begin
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
