-- WhatsApp dos convidados e "envio guiado" (rodar DEPOIS da 0006).
-- Os anfitriões podem informar o WhatsApp de cada convite (à mão ou pela
-- planilha) para abrir a conversa já com o link pessoal. A Celebrio NÃO envia
-- mensagens: quem envia é o próprio anfitrião, pelo WhatsApp dele.
-- sent_at guarda quando o anfitrião abriu essa conversa, para o painel mostrar
-- quem já recebeu.

alter table public.guests
  add column if not exists phone text,
  add column if not exists sent_at timestamptz;

alter table public.guests drop constraint if exists guests_phone_format;
alter table public.guests
  -- só dígitos, com código do país (ex.: 5511912345678)
  add constraint guests_phone_format check (phone is null or phone ~ '^[1-9][0-9]{9,14}$');

-- A página do convidado não precisa do telefone nem de quando foi enviado:
-- quem abrir um link encaminhado não vê o número de ninguém.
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
    'guest', case when g.id is null then null else to_jsonb(g) - 'phone' - 'sent_at' end
  );
end $$;

grant execute on function public.public_invite(text, text) to anon, authenticated;
