-- Celebrio: banco da plataforma (convites, parceiros, convidados, fotos e pagamentos)
-- Rode no Supabase: SQL Editor › New query › cole este arquivo › Run.

create extension if not exists pgcrypto;

-- ---------- tabelas ----------
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  category text not null,
  template_id text not null,
  base_lang text not null default 'pt-BR',
  languages text[] not null default array['pt-BR'],
  content jsonb not null default '{}'::jsonb,
  translations jsonb not null default '{}'::jsonb,
  translation_sources jsonb not null default '{}'::jsonb,
  tables jsonb not null default '[]'::jsonb,
  open_link boolean not null default false,
  show_tables boolean not null default false,
  paid boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invite_members (
  invite_id uuid not null references public.invites (id) on delete cascade,
  email text not null check (email = lower(email)),
  name text not null default '',
  role text not null default 'partner' check (role in ('owner', 'partner')),
  created_at timestamptz not null default now(),
  primary key (invite_id, email)
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.invites (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(12), 'hex'),
  label text not null default '',
  people jsonb not null default '[]'::jsonb,
  plus_one boolean not null default false,
  kids boolean not null default false,
  table_id text,
  via_open_link boolean not null default false,
  response jsonb,
  created_at timestamptz not null default now()
);
create index guests_invite_idx on public.guests (invite_id);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.invites (id) on delete cascade,
  path text not null,
  url text not null,
  by_name text not null default '',
  created_at timestamptz not null default now()
);
create index photos_invite_idx on public.photos (invite_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.invites (id) on delete cascade,
  provider text not null default 'mercadopago',
  provider_id text,
  status text not null,
  amount numeric(10, 2) not null,
  raw jsonb,
  created_at timestamptz not null default now()
);

-- ---------- regras ----------
-- quem pode mexer num convite: o dono ou um parceiro (pelo e-mail da conta)
create or replace function public.is_invite_member(p_invite uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from invites i where i.id = p_invite and i.owner_id = auth.uid())
      or exists (select 1 from invite_members m where m.invite_id = p_invite and m.email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.is_invite_owner(p_invite uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from invites i where i.id = p_invite and i.owner_id = auth.uid());
$$;

-- o cliente nunca marca o convite como pago: só o webhook (service role) faz isso
create or replace function public.protect_invite_fields()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.paid := false;
      new.paid_at := null;
      new.owner_id := auth.uid();
    else
      new.paid := old.paid;
      new.paid_at := old.paid_at;
      new.owner_id := old.owner_id;
      new.slug := old.slug;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger invites_protect before insert or update on public.invites
  for each row execute function public.protect_invite_fields();

-- o dono vira membro automaticamente
create or replace function public.add_owner_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into invite_members (invite_id, email, name, role)
  select new.id, lower(u.email), coalesce(u.raw_user_meta_data ->> 'full_name', ''), 'owner'
  from auth.users u where u.id = new.owner_id
  on conflict do nothing;
  return new;
end $$;
create trigger invites_owner_member after insert on public.invites
  for each row execute function public.add_owner_member();

alter table public.invites enable row level security;
alter table public.invite_members enable row level security;
alter table public.guests enable row level security;
alter table public.photos enable row level security;
alter table public.payments enable row level security;

create policy invites_select on public.invites for select using (public.is_invite_member(id));
create policy invites_insert on public.invites for insert with check (owner_id = auth.uid());
create policy invites_update on public.invites for update using (public.is_invite_member(id));
create policy invites_delete on public.invites for delete using (owner_id = auth.uid());

create policy members_select on public.invite_members for select using (public.is_invite_member(invite_id));
create policy members_insert on public.invite_members for insert with check (public.is_invite_member(invite_id) and role = 'partner');
create policy members_delete on public.invite_members for delete using (public.is_invite_owner(invite_id) and role = 'partner');

create policy guests_all on public.guests for all using (public.is_invite_member(invite_id)) with check (public.is_invite_member(invite_id));
create policy photos_select on public.photos for select using (public.is_invite_member(invite_id));
create policy photos_delete on public.photos for delete using (public.is_invite_member(invite_id));
create policy payments_select on public.payments for select using (public.is_invite_member(invite_id));

-- ---------- área pública (convidados, sem login) ----------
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
      'translations', inv.translations, 'open_link', inv.open_link, 'paid', inv.paid,
      'show_tables', inv.show_tables, 'tables', case when inv.show_tables then inv.tables else '[]'::jsonb end),
    'guest', case when g.id is null then null else to_jsonb(g) end
  );
end $$;

create or replace function public.submit_rsvp(p_slug text, p_token text, p_response jsonb, p_label text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  inv invites;
  people jsonb;
begin
  select * into inv from invites where slug = p_slug;
  if not found or not inv.paid then raise exception 'invite-unavailable'; end if;
  if jsonb_typeof(p_response -> 'people') <> 'array' or jsonb_array_length(p_response -> 'people') = 0
     or jsonb_array_length(p_response -> 'people') > 30 or length(p_response::text) > 20000 then
    raise exception 'invalid-response';
  end if;
  if p_token is not null then
    update guests set response = p_response where invite_id = inv.id and token = p_token;
    if not found then raise exception 'guest-not-found'; end if;
  elsif inv.open_link then
    select coalesce(jsonb_agg(jsonb_build_object('name', left(p ->> 'name', 120), 'kid', coalesce((p ->> 'kid')::boolean, false))), '[]'::jsonb)
      into people from jsonb_array_elements(p_response -> 'people') p;
    insert into guests (invite_id, label, people, kids, via_open_link, response)
    values (inv.id, left(coalesce(p_label, ''), 200), people,
            exists (select 1 from jsonb_array_elements(people) x where (x ->> 'kid')::boolean), true, p_response);
  else
    raise exception 'token-required';
  end if;
end $$;

create or replace function public.photo_upload_target(p_slug text)
returns uuid language sql stable security definer set search_path = public as $$
  select id from invites where slug = p_slug and paid;
$$;

create or replace function public.add_guest_photo(p_slug text, p_path text, p_url text, p_by text)
returns void language plpgsql security definer set search_path = public as $$
declare inv_id uuid;
begin
  select id into inv_id from invites where slug = p_slug and paid;
  if inv_id is null or split_part(p_path, '/', 1) <> inv_id::text then raise exception 'invalid'; end if;
  insert into photos (invite_id, path, url, by_name) values (inv_id, p_path, p_url, left(coalesce(p_by, ''), 80));
end $$;

create or replace function public.public_photos(p_slug text)
returns setof photos language sql stable security definer set search_path = public as $$
  select p.* from photos p join invites i on i.id = p.invite_id
  where i.slug = p_slug and i.paid order by p.created_at desc limit 200;
$$;

grant execute on function public.public_invite(text, text) to anon, authenticated;
grant execute on function public.submit_rsvp(text, text, jsonb, text) to anon, authenticated;
grant execute on function public.photo_upload_target(text) to anon, authenticated;
grant execute on function public.add_guest_photo(text, text, text, text) to anon, authenticated;
grant execute on function public.public_photos(text) to anon, authenticated;

-- ---------- arquivos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('invite-media', 'invite-media', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'audio/mpeg', 'audio/mp3']),
  ('guest-photos', 'guest-photos', true, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- fotos e músicas do casal: só membros do convite enviam/apagam (pasta = id do convite)
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'invite-media' and public.is_invite_member(((storage.foldername(name))[1])::uuid));
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'invite-media' and public.is_invite_member(((storage.foldername(name))[1])::uuid));

-- fotos dos convidados: qualquer pessoa envia para a pasta de um convite publicado
create policy guest_photos_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'guest-photos' and exists (
    select 1 from public.invites i where i.id::text = (storage.foldername(name))[1] and i.paid));
create policy guest_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'guest-photos' and public.is_invite_member(((storage.foldername(name))[1])::uuid));
