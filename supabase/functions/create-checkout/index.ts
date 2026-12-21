// Cria o pagamento no Mercado Pago (Checkout Pro: Pix, cartão e boleto).
// Segredos: MP_ACCESS_TOKEN, SITE_URL (ex.: https://hugo-16.github.io/CELEBRIO/), INVITE_PRICE e
// RSVP_PRICE (opcionais, padrão 57.90 e 17.90)
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'
import { allow, clientIp } from '../_shared/rateLimit.ts'
import { invitePrice, type Plan, rsvpPrice } from '../_shared/price.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const auth = req.headers.get('Authorization') ?? ''
  const url = Deno.env.get('SUPABASE_URL')!
  const sb = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: u } = await sb.auth.getUser()
  if (!u?.user) return json({ error: 'unauthorized' }, 401)
  // até 10 tentativas de pagamento a cada 10 minutos por conta e 30 por IP
  if (!(await allow(`user:${u.user.id}:checkout`, 10, 600)) || !(await allow(`ip:${clientIp(req)}:checkout`, 30, 600)))
    return json({ error: 'rate-limited' }, 429)

  const body = (await req.json().catch(() => null)) as { inviteId?: unknown; rsvp?: unknown } | null
  const inviteId = typeof body?.inviteId === 'string' ? body.inviteId : ''
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(inviteId)) return json({ error: 'invalid' }, 400)
  // a regra de acesso do banco garante que só membros do convite o enxergam
  const { data: invite } = await sb.from('invites').select('id, paid, rsvp_paid, content').eq('id', inviteId).maybeSingle()
  if (!invite) return json({ error: 'not-found' }, 404)
  // só cobra o que falta: o convite, o adicional de confirmação de presença, ou os dois
  const wantsRsvp = body?.rsvp === true && !invite.rsvp_paid
  if (invite.paid && !wantsRsvp) return json({ error: 'already-paid' }, 409)
  const plan: Plan = invite.paid ? 'rsvp' : wantsRsvp ? 'invite_rsvp' : 'invite'

  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/?$/, '/')
  const back = (status: string) => `${site}#/painel/${invite.id}/pagamento?status=${status}${plan === 'rsvp' ? '&item=confirmacao' : ''}`
  const rawNames = invite.content?.names
  const names = (Array.isArray(rawNames) ? rawNames : []).filter((n): n is string => typeof n === 'string' && !!n).join(' & ').slice(0, 120)

  const item = (id: string, title: string, unit_price: number) => ({ id, title: `${title}${names ? ` · ${names}` : ''}`, quantity: 1, unit_price, currency_id: 'BRL' })

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': crypto.randomUUID() },
    body: JSON.stringify({
      items: [
        ...(plan !== 'rsvp' ? [item('convite', 'Convite Celebrio', invitePrice())] : []),
        ...(plan !== 'invite' ? [item('confirmacao', 'Confirmação de presença Celebrio', rsvpPrice())] : []),
      ],
      payer: { email: u.user.email },
      external_reference: invite.id,
      // o webhook lê o plano daqui para saber o que liberar (e confere o valor)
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
