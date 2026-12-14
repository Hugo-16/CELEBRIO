-- Radar de uso do plano grátis (rodar DEPOIS da 0002).
-- Mede o que o plano Free do Supabase limita e dá para ver por SQL:
-- tamanho do banco, espaço das fotos (Storage) e usuários ativos no mês.
-- Só o servidor (service_role) consegue chamar; quem chama é a Edge Function
-- usage-report, que o GitHub Actions consulta uma vez por dia.

create or replace function private.usage_report()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'db_bytes', pg_catalog.pg_database_size(pg_catalog.current_database()),
    'storage_bytes', coalesce((
      select sum(coalesce((o.metadata ->> 'size')::bigint, 0)) from storage.objects o
    ), 0),
    'storage_by_bucket', coalesce((
      select jsonb_object_agg(b.bucket_id, b.bytes)
      from (
        select o.bucket_id, sum(coalesce((o.metadata ->> 'size')::bigint, 0)) as bytes
        from storage.objects o group by o.bucket_id
      ) b
    ), '{}'::jsonb),
    'mau', (
      select count(*) from auth.users u
      where u.last_sign_in_at > now() - interval '30 days'
    ),
    'users', (select count(*) from auth.users),
    'invites', (select count(*) from public.invites),
    'paid_invites', (select count(*) from public.invites i where i.paid_at is not null),
    'guests', (select count(*) from public.guests),
    'measured_at', now()
  );
$$;

revoke all on function private.usage_report() from public, anon, authenticated;
grant usage on schema private to service_role;
grant execute on function private.usage_report() to service_role;

-- A Edge Function chama por RPC no esquema public; o invólucro também é só do servidor.
create or replace function public.usage_report()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$ select private.usage_report(); $$;

revoke all on function public.usage_report() from public, anon, authenticated;
grant execute on function public.usage_report() to service_role;
