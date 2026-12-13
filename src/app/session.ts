import { useEffect, useSyncExternalStore } from 'react'
import { backend, type User } from './backend'

/** Sessão do usuário compartilhada entre as telas */
type State = { ready: boolean; user: User | null }
let state: State = { ready: false, user: null }
const listeners = new Set<() => void>()
const set = (s: State) => {
  state = s
  listeners.forEach((l) => l())
}

let started = false
function start() {
  if (started) return
  started = true
  backend.auth.getUser().then((user) => set({ ready: true, user }))
  backend.auth.onChange((user) => set({ ready: true, user }))
}

/**
 * Depois do login com Google ou link mágico, o Supabase volta com
 * ?voltar=<rota>&code=...; aqui levamos a pessoa para a rota pedida e
 * limpamos o endereço.
 */
export function handleAuthReturn() {
  const params = new URLSearchParams(window.location.search)
  const back = params.get('voltar')
  if (!back) return
  const clean = () => {
    const u = new URL(window.location.href)
    u.search = ''
    u.hash = back
    window.history.replaceState(null, '', u.toString())
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
  // espera o Supabase trocar o código pela sessão antes de limpar a URL
  if (params.has('code')) {
    const off = backend.auth.onChange((u) => {
      if (u) {
        off()
        clean()
      }
    })
    setTimeout(clean, 6000)
  } else clean()
}

export function useSession() {
  useEffect(start, [])
  start()
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}
