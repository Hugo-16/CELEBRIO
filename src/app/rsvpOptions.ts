import { AGE_PRESETS, type InviteContent } from './backend/types'

/** "0-3" ou "12-17": idades de 0 a 20, início ≤ fim */
export const AGE_BAND_RE = /^(\d{1,2})-(\d{1,2})$/
export function isAgeBand(v: string) {
  const m = AGE_BAND_RE.exec(v.trim())
  return Boolean(m && +m[1] <= +m[2] && +m[2] <= 20)
}

/** Lê "0-3, 4-10, 11-17" → lista limpa (ou null se algo não confere) */
export function parseAgeBands(text: string): string[] | null {
  const parts = text
    .split(/[,;\s]+/)
    .map((x) => x.trim().replace(/[–—]/g, '-'))
    .filter(Boolean)
  if (!parts.length || parts.length > 8 || !parts.every(isAgeBand)) return null
  return parts
}

/** Faixas de idade que o formulário oferece e o painel soma */
export function ageBandsOf(c: Pick<InviteContent, 'kidsAges'>): string[] {
  const k = c.kidsAges
  if (k?.preset === 'custom') {
    const ok = (k.custom ?? []).filter(isAgeBand)
    if (ok.length) return ok
  }
  const preset = k?.preset && k.preset !== 'custom' ? AGE_PRESETS[k.preset] : undefined
  return [...(preset ?? AGE_PRESETS.standard)]
}

export const newId = () => Math.random().toString(36).slice(2, 10)
