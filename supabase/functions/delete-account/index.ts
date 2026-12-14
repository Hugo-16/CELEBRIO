// Exclui a conta de quem chamou (direito de eliminação, art. 18 da LGPD):
// arquivos dos convites de que é dono, os convites (convidados, fotos,
// pagamentos e parceiros saem em cascata), a participação como parceiro em
// convites de outras pessoas e, por fim, o usuário do Auth.
// Segredos: usa só SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY, que o Supabase já fornece.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'

const BUCKETS = ['invite-media', 'invite-music', 'guest-photos']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method' }, 405)

  const url = Deno.env.get('SUPABASE_URL')!
  const auth = req.headers.get('Authorization') ?? ''
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: u } = await asUser.auth.getUser()
  const user = u?.user
  if (!user) return json({ error: 'unauthorized' }, 401)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  const { data: owned, error: listErr } = await admin.from('invites').select('id').eq('owner_id', user.id)
  if (listErr) return json({ error: 'list' }, 500)

  // arquivos: cada convite tem uma pasta com o próprio id em cada bucket
  for (const { id } of owned ?? []) {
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
  }

  if (owned?.length) {
    const { error } = await admin.from('invites').delete().eq('owner_id', user.id)
    if (error) return json({ error: 'invites' }, 500)
  }
  if (user.email) {
    const { error } = await admin.from('invite_members').delete().eq('email', user.email.toLowerCase()).eq('role', 'partner')
    if (error) return json({ error: 'members' }, 500)
  }

  const { error: delErr } = await admin.auth.admin.deleteUser(user.id)
  if (delErr) return json({ error: 'auth' }, 500)
  return json({ ok: true })
})
