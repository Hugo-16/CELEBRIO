import type { Lang } from '../i18n/langs'

/**
 * WhatsApp digitado → só dígitos com código do país (ex.: 5511912345678).
 * Com "+" ou "00" na frente, vale o código que a pessoa escreveu. Sem ele, um
 * número de 10 ou 11 dígitos em português do Brasil ganha o 55; nos outros
 * idiomas o código do país é pedido no próprio campo.
 * Devolve '' para campo vazio e null para número que não dá para usar.
 */
export function normalizeWhatsapp(raw: string, lang: Lang): string | null {
  const text = raw.trim()
  if (!text) return ''
  if (/[^\d\s()+.-]/.test(text)) return null
  let digits = text.replace(/\D/g, '')
  const international = text.startsWith('+') || digits.startsWith('00')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (!international) {
    if (lang === 'pt-BR' && (digits.length === 10 || digits.length === 11)) digits = `55${digits}`
    else if (lang !== 'pt-BR' && digits.length < 11) return null
  }
  return /^[1-9]\d{9,14}$/.test(digits) ? digits : null
}

/** Para mostrar no campo: +55 (11) 91234-5678 no Brasil, +código e o resto nos outros */
export function formatWhatsapp(digits: string | null): string {
  if (!digits) return ''
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits)
  if (br) return `+55 (${br[1]}) ${br[2]}-${br[3]}`
  return `+${digits}`
}
