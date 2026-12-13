import { useCallback, useSyncExternalStore } from 'react'
import { LANGS, SOURCE_LANG, isLang, matchLang, type Lang } from './langs'
import { siteDict } from './site'
import { appDict } from './app'

export * from './langs'

/**
 * Tradução da interface.
 *
 * - `useLang()` devolve o idioma atual e a função para trocá-lo.
 * - `useT()` devolve `t('chave.aninhada', { nome: 'Ana' })`.
 * - `tx(texto, lang)` resolve textos de conteúdo que podem vir como string
 *   (só pt-BR) ou como objeto { 'pt-BR': ..., en: ... }.
 *
 * Dicionários: src/i18n/site (site institucional) e src/i18n/app (criação,
 * painel e convite). Cada um tem um arquivo por idioma; o pt-BR define as
 * chaves e os outros podem omitir chaves (caem no pt-BR).
 */

const STORAGE_KEY = 'celebrio:idioma'
const listeners = new Set<() => void>()

function detect(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang')
    if (isLang(fromUrl)) return fromUrl
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    /* sem armazenamento */
  }
  return matchLang(navigator.languages ?? [navigator.language]) ?? SOURCE_LANG
}

let current: Lang = typeof window === 'undefined' ? SOURCE_LANG : detect()
if (typeof document !== 'undefined') document.documentElement.lang = current

export function getLang() {
  return current
}

export function setLang(lang: Lang) {
  if (lang === current) return
  current = lang
  document.documentElement.lang = lang
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* ignora */
  }
  listeners.forEach((l) => l())
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, getLang)
  return { lang, setLang }
}

type Dict = { [k: string]: string | Dict }
type Vars = Record<string, string | number>

const dicts: Record<Lang, Dict[]> = Object.fromEntries(
  LANGS.map((l) => [l.code, [siteDict[l.code] as Dict, appDict[l.code] as Dict]]),
) as Record<Lang, Dict[]>

function lookup(dict: Dict | undefined, key: string): string | undefined {
  let node: string | Dict | undefined = dict
  for (const part of key.split('.')) {
    if (!node || typeof node === 'string') return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

function fill(text: string, vars?: Vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

/** Tradução fora de componentes (usa o idioma pedido ou o atual) */
export function translate(key: string, vars?: Vars, lang: Lang = current): string {
  for (const d of dicts[lang]) {
    const hit = lookup(d, key)
    if (hit !== undefined) return fill(hit, vars)
  }
  if (lang !== SOURCE_LANG) return translate(key, vars, SOURCE_LANG)
  if (import.meta.env.DEV) console.warn(`[i18n] chave sem texto: ${key}`)
  return key
}

export function useT(langOverride?: Lang) {
  const { lang } = useLang()
  const l = langOverride ?? lang
  return useCallback((key: string, vars?: Vars) => translate(key, vars, l), [l])
}

/** Texto de conteúdo: string (pt-BR) ou mapa por idioma */
export type Text = string | Partial<Record<Lang, string>>

export function tx(text: Text | undefined, lang: Lang = current): string {
  if (text === undefined) return ''
  if (typeof text === 'string') return text
  return text[lang] ?? text[SOURCE_LANG] ?? Object.values(text)[0] ?? ''
}

/** Formatação de datas e moedas no idioma atual */
export function formatDate(iso: string, lang: Lang = current, opts: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) {
  if (!iso) return ''
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  return new Intl.DateTimeFormat(lang, opts).format(d)
}

export function formatMoney(value: number, currency = 'BRL', lang: Lang = current) {
  return new Intl.NumberFormat(lang, { style: 'currency', currency }).format(value)
}
