-- 0008: convite pago mantém o essencial.
-- Depois do pagamento (convite já enviado aos convidados), nomes, data e
-- modelo ficam como foram publicados. O resto (locais, horários, textos,
-- fotos, música, cores) continua editável. Decisão do Hugo em 15/dez.
-- Só o service_role (webhook do Mercado Pago, suporte) pode mudar isso.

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
