// Preços: definidos SÓ no servidor. O navegador nunca manda valor, só diz se
// quer o adicional de confirmação de presença.
// INVITE_PRICE e RSVP_PRICE (segredos das funções) podem mudar os preços; se vierem
// vazios, inválidos ou fora da faixa, vale o padrão. Os mesmos valores são usados
// para criar o pagamento e para conferir o que foi pago.
const DEFAULT_PRICE = 57.9
const DEFAULT_RSVP_PRICE = 17.9

function priceFrom(name: string, fallback: number): number {
  const text = (Deno.env.get(name) ?? '').trim()
  if (!text) return fallback
  // aceita "57.90", "57,90", "R$ 1.234,56"
  const clean = text.replace(/[^\d.,]/g, '')
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean
  const raw = Number(normalized)
  if (Number.isFinite(raw) && raw >= 1 && raw <= 10000) return Math.round(raw * 100) / 100
  console.warn(`${name} inválido ("${text}"); usando ${fallback}`)
  return fallback
}

export const invitePrice = () => priceFrom('INVITE_PRICE', DEFAULT_PRICE)
export const rsvpPrice = () => priceFrom('RSVP_PRICE', DEFAULT_RSVP_PRICE)

/** O que um pagamento libera: só o convite, os dois juntos, ou só o adicional (convite já publicado) */
export type Plan = 'invite' | 'invite_rsvp' | 'rsvp'

export const planOf = (v: unknown): Plan | null => (v === 'invite' || v === 'invite_rsvp' || v === 'rsvp' ? v : null)

/**
 * Pagamento sem plano = checkout aberto antes de a confirmação virar adicional,
 * quando ela vinha no preço do convite: libera os dois.
 */
export const planGrants = (plan: Plan | null) => ({ invite: plan !== 'rsvp', rsvp: plan !== 'invite' })

export function planPrice(plan: Plan | null): number {
  const cents = (v: number) => Math.round(v * 100)
  if (plan === 'rsvp') return rsvpPrice()
  if (plan === 'invite_rsvp') return (cents(invitePrice()) + cents(rsvpPrice())) / 100
  return invitePrice()
}
