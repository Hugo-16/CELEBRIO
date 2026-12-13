import type { Lang } from '../i18n/langs'
import type { Backend } from './backend'
import type { Invite, InviteContent } from './backend/types'

/**
 * Tradução automática do convite.
 *
 * Cada texto livre escrito pelo casal tem um caminho (ex.: "faq.2.a").
 * Ao salvar, enviamos para tradução só os textos novos ou alterados, para
 * cada idioma escolhido além do idioma de origem. Nomes, endereços, horas
 * e links nunca são traduzidos.
 */
const TRANSLATABLE = new Set([
  'cover.phrase',
  'cover.celebrating',
  'cover.quote',
  'cover.parents',
  'countdown.title',
  'countdown.phrase',
  'story.text',
  'venues.notes',
  'stays.*.description',
  'program.items.*.title',
  'program.items.*.description',
  'dress.title',
  'dress.note',
  'gifts.title',
  'gifts.text',
  'rsvp.title',
  'rsvp.thanks',
  'rsvp.messageLabel',
  'faq.*.q',
  'faq.*.a',
  'photos.before',
  'photos.after',
  'footer.message',
])

/** Lista [caminho, texto] de todos os textos traduzíveis preenchidos */
export function translatableEntries(content: InviteContent): [string, string][] {
  const out: [string, string][] = []
  const walk = (node: unknown, path: string[]) => {
    if (typeof node === 'string') {
      const pattern = path.map((p) => (/^\d+$/.test(p) ? '*' : p)).join('.')
      if (TRANSLATABLE.has(pattern) && node.trim()) out.push([path.join('.'), node])
      return
    }
    if (Array.isArray(node)) node.forEach((v, i) => walk(v, [...path, String(i)]))
    else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) walk(v, [...path, k])
  }
  walk(content, [])
  return out
}

/** Texto do convite no idioma pedido (tradução, se houver; senão, o original) */
export function localizedText(invite: Pick<Invite, 'translations' | 'baseLang'>, lang: Lang, path: string, original: string) {
  if (!original) return ''
  if (lang === invite.baseLang) return original
  return invite.translations[lang]?.[path] || original
}

export type TranslateResult = { translations: Invite['translations']; translationSources: Invite['translationSources']; count: number }

/** Traduz o que mudou desde a última tradução. Devolve os campos atualizados do convite. */
export async function translateInvite(backend: Backend, invite: Invite): Promise<TranslateResult> {
  const entries = translatableEntries(invite.content)
  const targets = invite.languages.filter((l) => l !== invite.baseLang)
  const translations: Invite['translations'] = { ...invite.translations }
  const sources: Invite['translationSources'] = {}
  let count = 0

  for (const lang of targets) {
    const current = { ...(translations[lang] ?? {}) }
    const pending = entries.filter(
      ([path, text]) => !current[path] || invite.translationSources[`${lang}:${path}`] !== text,
    )
    if (pending.length) {
      const out = await backend.translate(
        pending.map(([, text]) => text),
        invite.baseLang,
        lang,
      )
      pending.forEach(([path], i) => {
        current[path] = out[i] ?? ''
      })
      count += pending.length
    }
    // remove traduções de textos que não existem mais
    const keep = new Set(entries.map(([p]) => p))
    for (const p of Object.keys(current)) if (!keep.has(p)) delete current[p]
    translations[lang] = current
    for (const [path, text] of entries) sources[`${lang}:${path}`] = text
  }
  for (const l of Object.keys(translations) as Lang[]) if (!targets.includes(l)) delete translations[l]
  return { translations, translationSources: sources, count }
}
