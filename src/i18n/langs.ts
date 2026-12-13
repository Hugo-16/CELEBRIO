/**
 * Idiomas da Celebrio. O português do Brasil é a língua de origem: todo texto
 * nasce nele e as outras línguas caem nele quando faltar uma tradução.
 */
export const LANGS = [
  { code: 'pt-BR', label: 'Português (Brasil)', short: 'PT-BR', deepl: 'PT-BR' },
  { code: 'pt-PT', label: 'Português (Portugal)', short: 'PT-PT', deepl: 'PT-PT' },
  { code: 'es', label: 'Español', short: 'ES', deepl: 'ES' },
  { code: 'en', label: 'English', short: 'EN', deepl: 'EN-US' },
  { code: 'it', label: 'Italiano', short: 'IT', deepl: 'IT' },
  { code: 'fr', label: 'Français', short: 'FR', deepl: 'FR' },
] as const

export type Lang = (typeof LANGS)[number]['code']
export const SOURCE_LANG: Lang = 'pt-BR'
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v)
export const langInfo = (code: Lang) => LANGS.find((l) => l.code === code)!

/** Melhor idioma para uma lista de preferências do navegador (ex.: navigator.languages) */
export function matchLang(prefs: readonly string[], allowed: readonly Lang[] = LANGS.map((l) => l.code)): Lang | null {
  for (const raw of prefs) {
    const p = raw.toLowerCase()
    const exact = allowed.find((l) => l.toLowerCase() === p)
    if (exact) return exact
    if (p.startsWith('pt')) {
      if (p === 'pt-pt' && allowed.includes('pt-PT')) return 'pt-PT'
      if (allowed.includes('pt-BR')) return 'pt-BR'
      if (allowed.includes('pt-PT')) return 'pt-PT'
    }
    const base = allowed.find((l) => l.split('-')[0] === p.split('-')[0])
    if (base) return base
  }
  return null
}
