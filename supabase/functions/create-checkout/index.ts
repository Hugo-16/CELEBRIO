// Cria o pagamento no Mercado Pago (Checkout Pro: Pix, cartão e boleto).
// Segredos: MP_ACCESS_TOKEN, SITE_URL (ex.: https://hugo-16.github.io/CELEBRIO/),
// INVITE_PRICE (padrão 57.90) e PHOTOS_PRICE (padrão 25.30; use 1 para testes).
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'
import { allow, clientIp } from '../_shared/rateLimit.ts'
import { invitePrice, photosPrice, type Plan } from '../_shared/price.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const auth = req.headers.get('Authorization') ?? ''
  const url = Deno.env.get('SUPABASE_URL')!
  const sb = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: u } = await sb.auth.getUser()
  if (!u?.user) return json({ error: 'unauthorized' }, 401)
  if (!(await allow(`user:${u.user.id}:checkout`, 10, 600)) || !(await allow(`ip:${clientIp(req)}:checkout`, 30, 600)))
    return json({ error: 'rate-limited' }, 429)

  const body = (await req.json().catch(() => null)) as { inviteId?: unknown; photos?: unknown } | null
  const inviteId = typeof body?.inviteId === 'string' ? body.inviteId : ''
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(inviteId)) return json({ error: 'invalid' }, 400)

  const { data: invite } = await sb.from('invites').select('id, paid, photos_paid, content').eq('id', inviteId).maybeSingle()
  if (!invite) return json({ error: 'not-found' }, 404)

  // confirmação de presença já vem incluída no convite; só o álbum de fotos é adicional pago
  const wantsPhotos = body?.photos === true && !invite.photos_paid
  if (invite.paid && !wantsPhotos) return json({ error: 'already-paid' }, 409)
  const plan: Plan = invite.paid ? 'photos' : wantsPhotos ? 'invite_photos' : 'invite'

  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/?$/, '/')
  const back = (status: string) => `${site}#/painel/${invite.id}/pagamento?status=${status}${plan === 'photos' ? '&item=fotos' : ''}`
  const rawNames = invite.content?.names
  const names = (Array.isArray(rawNames) ? rawNames : []).filter((n): n is string => typeof n === 'string' && !!n).join(' & ').slice(0, 120)

  const item = (id: string, title: string, unit_price: number) => ({ id, title: `${title}${names ? ` · ${names}` : ''}`, quantity: 1, unit_price, currency_id: 'BRL' })

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': crypto.randomUUID() },
    body: JSON.stringify({
      items: [
        ...(plan !== 'photos' ? [item('convite', 'Convite Celebrio', invitePrice())] : []),
        ...(plan !== 'invite' ? [item('fotos', 'Fotos dos convidados Celebrio', photosPrice())] : []),
      ],
      payer: { email: u.user.email },
      external_reference: invite.id,
      metadata: { invite_id: invite.id, user_id: u.user.id, plan },
      back_urls: { success: back('aprovado'), pending: back('pendente'), failure: back('falhou') },
      auto_return: 'approved',
      notification_url: `${url}/functions/v1/mp-webhook`,
      statement_descriptor: 'CELEBRIO',
    }),
  })
  if (!res.ok) return json({ error: 'mercadopago', status: res.status }, 502)
  const pref = (await res.json()) as { init_point: string }
  return json({ url: pref.init_point })
})
