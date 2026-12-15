-- Permissões das tabelas para a API (rodar DEPOIS da 0004).
-- Projetos novos do Supabase não liberam mais as tabelas do esquema public para
-- os papéis da API automaticamente: sem isto, o painel dá "permission denied
-- for table invites". As regras de linha (RLS) da 0001/0002 continuam valendo:
-- aqui só abrimos as mesmas operações que elas já permitem, para quem está logado.
-- Visitantes (anon) não leem tabela nenhuma: usam só as funções públicas
-- (public_invite, submit_rsvp, fotos), já liberadas na 0001.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on public.invites to authenticated;
grant select, insert, delete on public.invite_members to authenticated;
grant select, insert, update, delete on public.guests to authenticated;
grant select, delete on public.photos to authenticated;
grant select on public.payments to authenticated;

-- funções usadas dentro das regras (RLS)
grant execute on function public.is_invite_member(uuid) to authenticated;
grant execute on function public.is_invite_owner(uuid) to authenticated;

-- servidor (Edge Functions: excluir conta, pagamento, radar, limites de uso)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines in schema public to service_role;

-- a tabela interna de limites continua fechada para o site
revoke all on public.rate_limits from anon, authenticated;

-- Criar convite com "insert ... returning" (o que o site faz) falhava: a função
-- is_invite_member enxerga o banco de antes do insert e não acha o convite novo.
-- O dono passa a ser reconhecido direto pela coluna owner_id.
drop policy if exists invites_select on public.invites;
create policy invites_select on public.invites for select
  using (owner_id = auth.uid() or public.is_invite_member(id));
