import { useSyncExternalStore } from 'react'
import type { PostHog } from 'posthog-js'
import { parseHash, type Route } from './router'

/**
 * Análise de uso (funil de visitantes) com o PostHog, servidor na Europa.
 *
 * - Só liga se houver VITE_POSTHOG_KEY no build E a pessoa aceitar no aviso
 *   de cookies (LGPD). Sem chave, o site segue só com armazenamento essencial.
 * - O código do PostHog só é baixado depois do "Aceitar".
 * - Nunca roda no convite do convidado nem na prévia (#/c/..., #/previa/...).
 * - Não identifica ninguém: sem nome, e-mail ou id de conta. Endereços vão
 *   sem ids, tokens e parâmetros (veja cleanUrl), campos digitados ficam
 *   mascarados nas gravações e o painel inteiro fica fora (classe ph-no-capture).
 *
 * Eventos do funil (nomes em português, para ler direto no PostHog): FUNNEL.
 */

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://eu.i.posthog.com'
const CONSENT_KEY = 'celebrio:consentimento-analise'

export const FUNNEL = {
  visit: 'Entrou no site',
  models: 'Viu os modelos',
  detail: 'Abriu um modelo',
  customContact: 'Pediu convite sob medida',
  createStart: 'Começou a criar',
  createStep: 'Avançou na criação',
  createExtra: 'Abriu um ajuste opcional',
  createFinish: 'Clicou em finalizar',
  signin: 'Viu o login',
  signinDone: 'Fez login',
  created: 'Convite criado',
  paymentView: 'Abriu o pagamento',
  photosToggle: 'Marcou fotos dos convidados',
  paymentStart: 'Clicou em pagar',
  published: 'Convite publicado',
  shared: 'Compartilhou o convite',
} as const

export type Consent = 'granted' | 'denied' | null

/** Há ferramenta de análise configurada neste build? */
export const analyticsAvailable = Boolean(KEY)

// ---------- consentimento ----------

const listeners = new Set<() => void>()

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return 'denied' // sem armazenamento: não rastreia
  }
}

export function setConsent(c: Exclude<Consent, null>) {
  try {
    localStorage.setItem(CONSENT_KEY, c)
  } catch {
    /* ignora */
  }
  if (c === 'granted') {
    void load().then((ph) => {
      ph?.opt_in_capturing()
      pageview()
    })
  } else {
    ph?.opt_out_capturing()
    ph?.reset()
    clearPosthogStorage()
  }
  listeners.forEach((l) => l())
}

/** Volta a pergunta (link "Preferências de cookies") */
export function reopenConsent() {
  reopened = true
  listeners.forEach((l) => l())
}
let reopened = false
export function consentDialogOpen() {
  return analyticsAvailable && (reopened || getConsent() === null)
}
export function closeConsentDialog() {
  reopened = false
  listeners.forEach((l) => l())
}

export function useConsentDialog() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    consentDialogOpen,
    () => false,
  )
}

function clearPosthogStorage() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('ph_') || k.includes('posthog'))
      .forEach((k) => localStorage.removeItem(k))
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith('ph_') || k.includes('posthog'))
      .forEach((k) => sessionStorage.removeItem(k))
  } catch {
    /* ignora */
  }
}

// ---------- endereço sem dados pessoais ----------

/** Rotas onde nada é coletado: páginas abertas pelos convidados */
function isPrivate(route: Route) {
  return route.name === 'guest' || route.name === 'preview'
}

/** Caminho da rota sem ids, tokens ou parâmetros (ex.: #/painel/:convite/pagamento) */
export function cleanPath(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'events':
      return '#/convites'
    case 'models':
      return `#/convites/${route.category}`
    case 'detail':
      return `#/convites/${route.category}/${route.template}`
    case 'customize':
      return `#/convites/${route.category}/${route.template}/personalizar`
    case 'create':
      return '#/criar'
    case 'signin':
      return '#/entrar'
    case 'panel':
      return route.inviteId ? `#/painel/:convite/${route.section}` : '#/painel'
    case 'guest':
      return '#/c/:convite'
    case 'preview':
      return '#/previa/:convite'
    case 'legal':
      return route.doc === 'privacy' ? '#/privacidade' : '#/termos'
    case 'account':
      return '#/minha-conta'
    case 'profile':
      return '#/perfil'
  }
}

function cleanUrl(url: unknown): unknown {
  if (typeof url !== 'string') return url
  try {
    const u = new URL(url)
    if (u.origin !== window.location.origin) return u.origin + u.pathname
    return u.origin + u.pathname + cleanPath(parseHash(u.hash))
  } catch {
    return undefined
  }
}

// ---------- PostHog ----------

let ph: PostHog | null = null
let loading: Promise<PostHog | null> | null = null

function currentRoute() {
  return parseHash(window.location.hash)
}

function load(): Promise<PostHog | null> {
  if (!KEY || getConsent() !== 'granted' || isPrivate(currentRoute())) return Promise.resolve(null)
  loading ??= import('posthog-js')
    .then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        ui_host: HOST.includes('eu.') ? 'https://eu.posthog.com' : 'https://us.posthog.com',
        person_profiles: 'identified_only', // ninguém é identificado: só visitantes anônimos
        persistence: 'localStorage',
        capture_pageview: false, // rotas por hash: enviamos à mão, com o endereço limpo
        capture_pageleave: true,
        autocapture: true,
        enable_heatmaps: true,
        disable_surveys: true,
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: '[data-privado]',
        },
        before_send: (ev) => {
          if (!ev) return ev
          if (isPrivate(currentRoute())) return null
          const p = ev.properties ?? {}
          for (const k of ['$current_url', '$referrer', '$initial_current_url', '$prev_pageview_pathname']) {
            if (k in p) p[k] = cleanUrl(p[k])
          }
          if (p.$set) for (const k of ['$current_url', '$referrer']) if (k in p.$set) p.$set[k] = cleanUrl(p.$set[k])
          if (p.$set_once)
            for (const k of ['$initial_current_url', '$initial_referrer'])
              if (k in p.$set_once) p.$set_once[k] = cleanUrl(p.$set_once[k])
          return ev
        },
      })
      ph = posthog
      return posthog
    })
    .catch(() => {
      loading = null
      return null
    })
  return loading
}

/** Envia um evento do funil (ignorado sem consentimento ou sem chave) */
export function track(event: string, props?: Record<string, unknown>) {
  if (!KEY || getConsent() !== 'granted' || isPrivate(currentRoute())) return
  void load().then((p) => p?.capture(event, props))
}

let lastPath = ''
/** Página vista: chamada a cada troca de rota */
export function pageview() {
  const route = currentRoute()
  if (!KEY || getConsent() !== 'granted' || isPrivate(route)) return
  const path = cleanPath(route)
  if (path === lastPath) return
  lastPath = path
  track('$pageview', { $current_url: window.location.origin + window.location.pathname + path, pagina: route.name })
  once(FUNNEL.visit)
  if (route.name === 'events' || route.name === 'models') track(FUNNEL.models, { evento: 'category' in route ? route.category : undefined })
  if (route.name === 'detail') track(FUNNEL.detail, { evento: route.category, modelo: route.template })
  if (route.name === 'signin') track(FUNNEL.signin)
}

const sent = new Set<string>()
/** Evento que só conta uma vez por visita à página */
export function once(event: string, props?: Record<string, unknown>) {
  if (sent.has(event)) return
  sent.add(event)
  track(event, props)
}

/** Liga a análise ao abrir o site (se já aceito antes) */
export function initAnalytics() {
  if (!KEY) return
  if (getConsent() === 'granted') pageview()
  window.addEventListener('hashchange', pageview)
}
