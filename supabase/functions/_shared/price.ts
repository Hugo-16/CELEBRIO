// Preço do convite: definido SÓ no servidor. O navegador nunca manda valor.
// INVITE_PRICE (segredo das funções) pode mudar o preço; se vier vazio, inválido
// ou fora da faixa, vale o padrão. O mesmo valor é usado para criar o pagamento
// e para conferir o que foi pago.
const DEFAULT_PRICE = 57.9

export function invitePrice(): number {
  const raw = Number((Deno.env.get('INVITE_PRICE') ?? '').replace(',', '.'))
  return Number.isFinite(raw) && raw >= 1 && raw <= 10000 ? Math.round(raw * 100) / 100 : DEFAULT_PRICE
}
