// Recebe o aviso do Mercado Pago, confere o pagamento direto na API dele e publica o convite.
// Publicar com: supabase functions deploy mp-webhook --no-verify-jwt
// Segredos: MP_ACCESS_TOKEN, INVITE_PRICE e RSVP_PRICE (opcionais) e MP_WEBHOOK_SECRET (recomendado: a
// "assinatura secreta" de Suas integrações › Webhooks no Mercado Pago). Com ele, avisos sem
// assinatura válida são recusados antes de qualquer consulta.
// E-mail de convite publicado (opcional): RESEND_API_KEY e EMAIL_FROM; ver _shared/publishedEmail.ts.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { allow, clientIp } from '../_shared/rateLimit.ts'
import { planGrants, planOf, planPrice } from '../_shared/price.ts'
import { sendPublishedEmailOnce } from '../_shared/publishedEmail.ts'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const enc = new TextEncoder()

/** Confere o cabeçalho x-signature (ts=...,v1=...) como descrito pelo Mercado Pago. */
async function validSignature(req: Request, dataId: string, secret: string) {
  const header = req.headers.get('x-signature') ?? ''
  const parts = Object.fromEntries(header.split(',').map((p) => p.trim().split('=', 2) as [string, string]))
  const ts = parts.ts
  const v1 = (parts.v1 ?? '').toLowerCase()
  if (!ts || !/^[0-9a-f]{64}$/.test(v1)) return false
  // reenvio de um aviso antigo não é perigoso: o pagamento é sempre conferido na API
  const requestId = req.headers.get('x-request-id')
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId
  const manifest = `id:${id};${requestId ? `request-id:${requestId};` : ''}ts:${ts};`
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(manifest)))
  const hex = Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('')
  // comparação em tempo constante
  let diff = 0
  for (let i = 0; i < 64; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i)
  return diff === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })
  const u = new URL(req.url)
  const queryId = u.searchParams.get('data.id') ?? u.searchParams.get('id')
  let id = queryId
  let type = u.searchParams.get('type') ?? u.searchParams.get('topic')
  try {
    const body = await req.json()
    const bodyId = body?.data?.id == null ? null : String(body.data.id)
    // a assinatura cobre o id da URL: o do corpo precisa ser o mesmo
    if (queryId && bodyId && bodyId !== queryId) return new Response('id mismatch', { status: 400 })
    id = queryId ?? bodyId
    type = body?.type ?? type
  } catch {
    /* sem corpo */
  }
  id = id == null ? null : String(id)
  if (type !== 'payment' || !id || !/^\d{1,20}$/.test(id)) return new Response('ignored', { status: 200 })

  const secret = Deno.env.get('MP_WEBHOOK_SECRET')
  if (secret && !(await validSignature(req, queryId ?? id, secret))) return new Response('invalid signature', { status: 401 })

  // até 300 avisos por minuto por IP (o Mercado Pago manda bem menos que isso)
  if (!(await allow(`ip:${clientIp(req)}:mp-webhook`, 300, 60))) return new Response('too many requests', { status: 429 })

  // nunca confiamos no corpo do aviso: buscamos o pagamento na API do Mercado Pago
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}` },
  }).catch(() => null)
  if (!res?.ok) return new Response('lookup failed', { status: 502 })
  const pay = (await res.json()) as {
    id: number
    status: string
    transaction_amount: number
    currency_id: string
    external_reference: string
    metadata?: { plan?: unknown }
  }
  const inviteId = String(pay.external_reference ?? '')
  if (!UUID.test(inviteId)) return new Response('ignored', { status: 200 })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const plan = planOf(pay.metadata?.plan)
  const grants = planGrants(plan)
  // um registro por pagamento (o Mercado Pago repete avisos); guardamos só o necessário
  const { error } = await admin.from('payments').upsert(
    {
      invite_id: inviteId,
      provider: 'mercadopago',
      provider_id: String(pay.id),
      status: pay.status,
      amount: pay.transaction_amount,
      plan,
      raw: { id: pay.id, status: pay.status, transaction_amount: pay.transaction_amount, currency_id: pay.currency_id },
    },
    { onConflict: 'provider,provider_id' },
  )
  if (error) {
    // convite inexistente: não adianta o Mercado Pago repetir
    if (error.code === '23503') return new Response('ignored', { status: 200 })
    // qualquer outro erro: 500 para o Mercado Pago tentar de novo mais tarde
    return new Response('db error', { status: 500 })
  }

  if (pay.status === 'approved' && pay.currency_id === 'BRL' && pay.transaction_amount >= planPrice(plan) - 0.001) {
    const { error: grantError } = await admin
      .from('invites')
      .update({
        ...(grants.invite ? { paid: true, paid_at: new Date().toISOString() } : {}),
        ...(grants.rsvp ? { rsvp_paid: true } : {}),
        ...(grants.photos ? { photos_paid: true } : {}),
      })
      .eq('id', inviteId)
    // pago mas não liberado: 500 para o Mercado Pago avisar de novo
    if (grantError) return new Response('db error', { status: 500 })
    // e-mail de "convite publicado" para o dono (só uma vez por convite; sem RESEND_API_KEY, não envia)
    if (grants.invite) await sendPublishedEmailOnce(admin, inviteId)
  } else if (pay.status === 'refunded' || pay.status === 'charged_back') {
    // estorno ou contestação: o que este pagamento liberou volta a ficar fechado, a não
    // ser que outro pagamento aprovado também cubra
    const { data: other, error: otherError } = await admin
      .from('payments')
      .select('plan')
      .eq('invite_id', inviteId)
      .eq('status', 'approved')
      .neq('provider_id', String(pay.id))
    if (otherError) return new Response('db error', { status: 500 })
    const kept = (other ?? []).map((p) => planGrants(planOf(p.plan)))
    const patch = {
      ...(grants.invite && !kept.some((k) => k.invite) ? { paid: false, paid_at: null } : {}),
      ...(grants.rsvp && !kept.some((k) => k.rsvp) ? { rsvp_paid: false } : {}),
      ...(grants.photos && !kept.some((k) => k.photos) ? { photos_paid: false } : {}),
    }
    if (Object.keys(patch).length) await admin.from('invites').update(patch).eq('id', inviteId)
  }
  return new Response('ok', { status: 200 })
})
