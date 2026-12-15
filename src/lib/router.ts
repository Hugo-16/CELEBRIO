import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { InviteStyle } from '../content/events'

/**
 * Rotas por hash (#/...), compatíveis com o GitHub Pages sem configuração
 * de servidor. Hashes sem barra (#modelos, #sobre...) continuam sendo
 * âncoras de seções da página inicial.
 *
 *   #/convites                              1. Escolha seu evento
 *   #/convites/<categoria>?estilo=<estilo>  2. Modelos da categoria
 *   #/convites/<categoria>/<modelo>         3. Detalhes do convite
 *   #/convites/<categoria>/<modelo>/personalizar   4. Personalização
 */
export type Route =
  | { name: 'home'; anchor?: string }
  | { name: 'events' }
  | { name: 'models'; category: string; style?: InviteStyle }
  | { name: 'detail'; category: string; template: string }
  | { name: 'customize'; category: string; template: string }
  | { name: 'create'; template?: string; category?: string }
  | { name: 'signin'; returnTo: string }
  | { name: 'panel'; inviteId?: string; section: PanelSection }
  | { name: 'guest'; slug: string; token: string | null }
  | { name: 'preview'; inviteId: string }
  | { name: 'legal'; doc: 'privacy' | 'terms'; section?: string }
  | { name: 'account' }
  | { name: 'profile' }

export const PANEL_SECTIONS = ['inicio', 'convite', 'parceiro', 'convidados', 'confirmacoes', 'mesas', 'fotos', 'pagamento'] as const
export type PanelSection = (typeof PANEL_SECTIONS)[number]

const BASE = 'convites'

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '')
  if (!raw.startsWith('/')) return { name: 'home', anchor: raw || undefined }

  const [path, query = ''] = raw.slice(1).split('?')
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent)
  const q = new URLSearchParams(query)
  switch (parts[0]) {
    case 'criar':
      return { name: 'create', template: q.get('modelo') ?? undefined, category: q.get('evento') ?? undefined }
    case 'entrar':
      return { name: 'signin', returnTo: q.get('voltar') || '#/painel' }
    case 'painel': {
      const [, inviteId, section] = parts
      const sec = (PANEL_SECTIONS as readonly string[]).includes(section ?? '') ? (section as PanelSection) : 'inicio'
      return { name: 'panel', inviteId, section: sec }
    }
    case 'c':
      if (parts[1]) return { name: 'guest', slug: parts[1], token: q.get('g') }
      return { name: 'home' }
    case 'privacidade':
      return { name: 'legal', doc: 'privacy', section: q.get('secao') ?? undefined }
    case 'termos':
      return { name: 'legal', doc: 'terms', section: q.get('secao') ?? undefined }
    case 'minha-conta':
      return { name: 'account' }
    case 'perfil':
      return { name: 'profile' }
    case 'previa':
      if (parts[1]) return { name: 'preview', inviteId: parts[1] }
      return { name: 'home' }
  }
  if (parts[0] !== BASE) return { name: 'home' }

  const [, category, template, step] = parts
  if (!category) return { name: 'events' }
  if (!template) {
    const style = new URLSearchParams(query).get('estilo') ?? undefined
    return { name: 'models', category, style: style as InviteStyle | undefined }
  }
  if (step === 'personalizar') return { name: 'customize', category, template }
  return { name: 'detail', category, template }
}

/** Endereços das etapas — use sempre estes construtores nos links */
export const paths = {
  home: (anchor = 'inicio') => `#${anchor}`,
  events: () => `#/${BASE}`,
  models: (category: string, style?: string) => `#/${BASE}/${category}${style ? `?estilo=${style}` : ''}`,
  detail: (category: string, template: string) => `#/${BASE}/${category}/${template}`,
  customize: (category: string, template: string) => `#/${BASE}/${category}/${template}/personalizar`,
  create: (template?: string, category?: string) => {
    const q = new URLSearchParams()
    if (template) q.set('modelo', template)
    if (category) q.set('evento', category)
    const qs = q.toString()
    return `#/criar${qs ? `?${qs}` : ''}`
  },
  signin: (returnTo = '#/painel') => `#/entrar?voltar=${encodeURIComponent(returnTo)}`,
  panel: (inviteId?: string, section: PanelSection = 'inicio') =>
    inviteId ? `#/painel/${inviteId}${section === 'inicio' ? '' : `/${section}`}` : '#/painel',
  guest: (slug: string, token?: string | null) => `#/c/${slug}${token ? `?g=${token}` : ''}`,
  preview: (inviteId: string) => `#/previa/${inviteId}`,
  privacy: (section?: string) => `#/privacidade${section ? `?secao=${section}` : ''}`,
  terms: () => '#/termos',
  account: () => '#/minha-conta',
  profile: () => '#/perfil',
}

/** Link absoluto (para compartilhar) de uma rota do site */
export function absoluteUrl(hash: string) {
  return window.location.origin + window.location.pathname + hash
}

export function navigate(hash: string) {
  if (window.location.hash === hash) return
  window.location.hash = hash
}

/** Chave que muda só quando a página muda (não com filtros nem âncoras) */
export function routeKey(route: Route) {
  switch (route.name) {
    case 'home':
      return 'home'
    case 'events':
      return 'events'
    case 'models':
      return `models/${route.category}`
    case 'create':
    case 'signin':
    case 'account':
    case 'profile':
      return route.name
    case 'legal':
      return `legal/${route.doc}`
    case 'panel':
      return `panel/${route.inviteId ?? ''}/${route.section}`
    case 'guest':
      return `guest/${route.slug}`
    case 'preview':
      return `preview/${route.inviteId}`
    default:
      return `${route.name}/${route.category}/${route.template}`
  }
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  const current = useRef(route)

  useEffect(() => {
    const onChange = () => {
      const next = parseHash(window.location.hash)
      const changesPage = routeKey(current.current) !== routeKey(next)
      current.current = next
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches
      // troca de página com fade suave entre a tela anterior e a nova
      if (changesPage && !reduced && !touch && doc.startViewTransition) {
        doc.startViewTransition(() => flushSync(() => setRoute(next)))
      } else {
        setRoute(next)
      }
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

/** Atualiza o endereço sem criar histórico nem trocar de página (ex.: filtros) */
export function replaceHash(hash: string) {
  window.history.replaceState(window.history.state, '', hash)
}
