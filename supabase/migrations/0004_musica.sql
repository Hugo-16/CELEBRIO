-- Música do convite (rodar DEPOIS da 0003).
-- Bucket próprio, só para áudio, com limite de 10 MB por arquivo. Segue o
-- mesmo estilo das fotos na 0002: pasta = id do convite, extensão conferida,
-- limite de envios por tempo e teto de arquivos por convite.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('invite-music', 'invite-music', true, 10485760, array['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/wav'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- confere, com permissão própria, se quem envia é do convite, se ainda cabe
-- música (até 30 arquivos guardados por convite) e se não passou do ritmo
-- (até 20 envios por hora por convite)
create or replace function private.invite_music_upload_ok(p_folder text)
returns boolean language plpgsql volatile security definer set search_path = public, storage as $$
declare
  v_id uuid;
begin
  begin
    v_id := p_folder::uuid;
  exception when others then
    return false;
  end;
  return public.is_invite_member(v_id)
     and (select count(*) from storage.objects o
          where o.bucket_id = 'invite-music' and (storage.foldername(o.name))[1] = p_folder) < 30
     and public.hit_rate_limit('invite:' || p_folder || ':music', 20, 3600);
end $$;
revoke execute on function private.invite_music_upload_ok(text) from public, anon;
grant execute on function private.invite_music_upload_ok(text) to authenticated;

drop policy if exists music_insert on storage.objects;
create policy music_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'invite-music'
    and array_length(storage.foldername(name), 1) = 1
    and name ~* '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(mp3|m4a|aac|ogg|wav)$'
    and private.invite_music_upload_ok((storage.foldername(name))[1])
  );

drop policy if exists music_delete on storage.objects;
create policy music_delete on storage.objects for delete to authenticated
  using (bucket_id = 'invite-music' and public.is_invite_member(((storage.foldername(name))[1])::uuid));
