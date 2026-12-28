// Preços: definidos SÓ no servidor. O navegador nunca manda valor, só diz se
// quer o adicional de fotos dos convidados.
// INVITE_PRICE e PHOTOS_PRICE (segredos das funções) podem mudar os preços (ex.: 1 para teste);
// se vierem vazios, inválidos ou fora da faixa, vale o padrão.
const DEFAULT_PRICE = 57.9
const DEFAULT_PHOTOS_PRICE = 25.3

function priceFrom(name: string, fallback: number): number {
  const text = (Deno.env.get(name) ?? '').trim()
  if (!text) return fallback
  // aceita "57.90", "57,90", "R$ 1.234,56" ou "1" (teste)
  const clean = text.replace(/[^\d.,]/g, '')
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean
  const raw = Number(normalized)
  if (Number.isFinite(raw) && raw >= 1 && raw <= 10000) return Math.round(raw * 100) / 100
  console.warn(`${name} inválido ("${text}"); usando ${fallback}`)
  return fallback
}

export const invitePrice = () => priceFrom('INVITE_PRICE', DEFAULT_PRICE)
export const photosPrice = () => priceFrom('PHOTOS_PRICE', DEFAULT_PHOTOS_PRICE)

/** O que um pagamento libera: convite (já inclui confirmação), os dois juntos, ou só fotos (convite já publicado) */
export type Plan = 'invite' | 'invite_photos' | 'photos' | 'invite_rsvp' | 'rsvp'

export const planOf = (v: unknown): Plan | null =>
  v === 'invite' || v === 'invite_photos' || v === 'photos' || v === 'invite_rsvp' || v === 'rsvp' ? v : null

export const planGrants = (plan: Plan | null) => ({
  invite: plan !== 'photos' && plan !== 'rsvp',
  rsvp: plan !== 'photos',
  photos: plan === 'invite_photos' || plan === 'photos',
})

export function planPrice(plan: Plan | null): number {
  const cents = (v: number) => Math.round(v * 100)
  if (plan === 'photos') return photosPrice()
  if (plan === 'invite_photos') return (cents(invitePrice()) + cents(photosPrice())) / 100
  return invitePrice()
}
