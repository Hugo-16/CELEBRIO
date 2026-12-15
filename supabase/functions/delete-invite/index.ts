// Exclui UM convite de quem chamou (botão "Excluir convite" do painel): os
// arquivos dele nos três buckets (fotos, música, fotos dos convidados) e o
// convite. Convidados, respostas, fotos, parceiros e pagamentos saem em cascata.
// Só a dona ou o dono do convite pode excluir (parceiros não), e só rascunho:
// convite pago fica salvo como foi publicado.
// Segredos: usa só SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY, que o Supabase já fornece.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'

const BUCKETS = ['invite-media', 'invite-music', 'guest-photos']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method' }, 405)

  const url = Deno.env.get('SUPABASE_URL')!
  const auth = req.headers.get('Authorization') ?? ''
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: u } = await asUser.auth.getUser()
  const user = u?.user
  if (!user) return json({ error: 'unauthorized' }, 401)

  const body = await req.json().catch(() => ({}))
  const id = typeof body?.inviteId === 'string' ? body.inviteId : ''
  if (!UUID.test(id)) return json({ error: 'invite' }, 400)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
  const { data: inv, error: getErr } = await admin.from('invites').select('id, owner_id, paid').eq('id', id).maybeSingle()
  if (getErr) return json({ error: 'get' }, 500)
  if (!inv) return json({ error: 'not-found' }, 404)
  if (inv.owner_id !== user.id) return json({ error: 'forbidden' }, 403)
  if (inv.paid) return json({ error: 'paid' }, 409)

  // arquivos: cada convite tem uma pasta com o próprio id em cada bucket
  for (const bucket of BUCKETS) {
    for (;;) {
      const { data: files, error } = await admin.storage.from(bucket).list(id, { limit: 1000 })
      if (error) return json({ error: 'storage-list' }, 500)
      if (!files?.length) break
      const { error: rmErr } = await admin.storage.from(bucket).remove(files.map((f) => `${id}/${f.name}`))
      if (rmErr) return json({ error: 'storage-remove' }, 500)
      if (files.length < 1000) break
    }
  }

  const { error } = await admin.from('invites').delete().eq('id', id)
  if (error) return json({ error: 'delete' }, 500)
  return json({ ok: true })
})
