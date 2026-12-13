// Recebe o aviso do Mercado Pago, confere o pagamento direto na API dele e publica o convite.
// Publicar com: supabase functions deploy mp-webhook --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const u = new URL(req.url)
  let id = u.searchParams.get('data.id') ?? u.searchParams.get('id')
  let type = u.searchParams.get('type') ?? u.searchParams.get('topic')
  try {
    const body = await req.json()
    id = body?.data?.id ?? id
    type = body?.type ?? type
  } catch {
    /* sem corpo */
  }
  if (type !== 'payment' || !id) return new Response('ignored', { status: 200 })

  // nunca confiamos no corpo do aviso: buscamos o pagamento na API do Mercado Pago
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}` },
  })
  if (!res.ok) return new Response('lookup failed', { status: 502 })
  const pay = (await res.json()) as { id: number; status: string; transaction_amount: number; currency_id: string; external_reference: string }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const price = Number(Deno.env.get('INVITE_PRICE') ?? '57.90')
  await admin.from('payments').insert({
    invite_id: pay.external_reference,
    provider: 'mercadopago',
    provider_id: String(pay.id),
    status: pay.status,
    amount: pay.transaction_amount,
    raw: pay,
  })
  if (pay.status === 'approved' && pay.currency_id === 'BRL' && pay.transaction_amount >= price - 0.001) {
    await admin.from('invites').update({ paid: true, paid_at: new Date().toISOString() }).eq('id', pay.external_reference)
  }
  return new Response('ok', { status: 200 })
})
