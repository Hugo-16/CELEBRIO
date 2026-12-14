// Preço do convite: definido SÓ no servidor. O navegador nunca manda valor.
// INVITE_PRICE (segredo das funções) pode mudar o preço; se vier vazio, inválido
// ou fora da faixa, vale o padrão. O mesmo valor é usado para criar o pagamento
// e para conferir o que foi pago.
const DEFAULT_PRICE = 57.9

export function invitePrice(): number {
  const text = (Deno.env.get('INVITE_PRICE') ?? '').trim()
  if (!text) return DEFAULT_PRICE
  // aceita "57.90", "57,90", "R$ 1.234,56"
  const clean = text.replace(/[^\d.,]/g, '')
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean
  const raw = Number(normalized)
  if (Number.isFinite(raw) && raw >= 1 && raw <= 10000) return Math.round(raw * 100) / 100
  console.warn(`INVITE_PRICE inválido ("${text}"); usando ${DEFAULT_PRICE}`)
  return DEFAULT_PRICE
}
