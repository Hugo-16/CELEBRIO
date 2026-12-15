-- WhatsApp e consentimento de novidades (rodar DEPOIS da 0005).
-- Uma linha por conta: o número que a pessoa informa no pagamento (para avisos
-- do pedido) e, SEPARADO, se ela aceitou receber novidades e ofertas da
-- Celebrio pelo WhatsApp (LGPD, art. 7º, I e art. 8º: consentimento livre,
-- caixa desmarcada, com prova de quando e com qual texto, e revogável).
-- Sai sozinha junto com a conta (on delete cascade), inclusive pela função
-- delete-account.

create table if not exists public.contact_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- só dígitos, com código do país (ex.: 5511912345678)
  whatsapp text check (whatsapp is null or whatsapp ~ '^[1-9][0-9]{9,14}$'),
  marketing_opt_in boolean not null default false,
  -- prova do consentimento: quando e o texto exato que a pessoa viu
  marketing_consent_at timestamptz,
  marketing_consent_text text check (marketing_consent_text is null or length(marketing_consent_text) <= 300),
  -- quando saiu (pelo site em "Meus dados" ou respondendo SAIR, marcado por vocês)
  marketing_opt_out_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.contact_prefs enable row level security;

-- cada pessoa só vê e altera a própria linha
drop policy if exists contact_prefs_select on public.contact_prefs;
create policy contact_prefs_select on public.contact_prefs for select
  using (user_id = auth.uid());
drop policy if exists contact_prefs_insert on public.contact_prefs;
create policy contact_prefs_insert on public.contact_prefs for insert
  with check (user_id = auth.uid());
drop policy if exists contact_prefs_update on public.contact_prefs;
create policy contact_prefs_update on public.contact_prefs for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update on public.contact_prefs to authenticated;
grant all on public.contact_prefs to service_role;

-- as datas são do servidor, não do navegador: entrar marca a data do
-- consentimento, sair marca a data da saída. Sem consentimento, não guarda texto.
create or replace function private.contact_prefs_stamp()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.marketing_opt_out_at := null;
    if new.marketing_opt_in then
      new.marketing_consent_at := now();
    else
      new.marketing_consent_at := null;
      new.marketing_consent_text := null;
    end if;
  elsif new.marketing_opt_in and not old.marketing_opt_in then
    -- entrou (ou voltou): novo consentimento, com o texto que viu agora
    new.marketing_consent_at := now();
    new.marketing_opt_out_at := null;
  else
    -- saiu, ou nada mudou: guarda a prova do consentimento anterior como estava
    new.marketing_consent_at := old.marketing_consent_at;
    new.marketing_consent_text := old.marketing_consent_text;
    new.marketing_opt_out_at := case
      when old.marketing_opt_in and not new.marketing_opt_in then now()
      else old.marketing_opt_out_at end;
  end if;
  return new;
end $$;

drop trigger if exists contact_prefs_stamp on public.contact_prefs;
create trigger contact_prefs_stamp before insert or update on public.contact_prefs
  for each row execute function private.contact_prefs_stamp();

-- Lista de remarketing (rodar no SQL Editor, que entra como administrador):
--   select c.whatsapp, u.email, c.marketing_consent_at
--   from public.contact_prefs c join auth.users u on u.id = c.user_id
--   where c.marketing_opt_in and c.whatsapp is not null
--   order by c.marketing_consent_at;
--
-- Quem respondeu SAIR no WhatsApp (troque o número):
--   update public.contact_prefs set marketing_opt_in = false where whatsapp = '5511912345678';
