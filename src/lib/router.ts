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

const BASE = 'convites'

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '')
  if (!raw.startsWith('/')) return { name: 'home', anchor: raw || undefined }

  const [path, query = ''] = raw.slice(1).split('?')
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent)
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
