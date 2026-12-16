-- 0009: e-mail de "convite publicado".
-- Guarda quando o e-mail foi enviado ao dono do convite, para mandar só uma vez
-- (o Mercado Pago repete avisos). Só o service_role (webhook) mexe nessa coluna.

alter table public.invites add column if not exists published_email_at timestamptz;

create or replace function public.protect_invite_fields()
returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' then
      new.paid := false;
      new.paid_at := null;
      new.owner_id := auth.uid();
      new.published_email_at := null;
    else
      new.paid := old.paid;
      new.paid_at := old.paid_at;
      new.owner_id := old.owner_id;
      new.slug := old.slug;
      new.published_email_at := old.published_email_at;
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
