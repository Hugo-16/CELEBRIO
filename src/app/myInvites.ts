import { useEffect, useSyncExternalStore } from 'react'
import { backend, type Invite } from './backend'
import { useSession } from './session'

/**
 * Convites de quem está logado, guardados para o cabeçalho, a página
 * inicial e o perfil não buscarem a mesma lista várias vezes.
 * `invites` fica `null` enquanto carrega (ou sem login).
 */
type State = { userId: string | null; invites: Invite[] | null; error: boolean }
let state: State = { userId: null, invites: null, error: false }
const listeners = new Set<() => void>()
const set = (s: State) => {
  state = s
  listeners.forEach((l) => l())
}
let loading: string | null = null

function load(userId: string) {
  if (loading === userId) return
  loading = userId
  backend.invites
    .listMine()
    .then((invites) => {
      if (loading === userId) set({ userId, invites, error: false })
    })
    .catch(() => {
      if (loading === userId) set({ userId, invites: null, error: true })
    })
    .finally(() => {
      if (loading === userId) loading = null
    })
}

/** Busca de novo (depois de criar ou excluir um convite) */
export function refreshMyInvites() {
  if (!state.userId) return
  loading = null
  load(state.userId)
}

export function useMyInvites() {
  const { ready, user } = useSession()
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
  const uid = user?.id ?? null
  useEffect(() => {
    if (!uid) {
      loading = null
      if (state.userId) set({ userId: null, invites: null, error: false })
      return
    }
    if (state.userId !== uid) {
      set({ userId: uid, invites: null, error: false })
      load(uid)
    } else if (!state.invites && !state.error) load(uid)
  }, [uid])
  const mine = snap.userId === uid ? snap : { userId: uid, invites: null, error: false }
  return {
    ready,
    user,
    invites: mine.invites,
    error: mine.error,
    /** já sabemos que a pessoa tem pelo menos um convite */
    hasInvites: Boolean(mine.invites?.length),
    /** visitante ou pessoa logada sem convite: mostra "Escolher meu convite" */
    showChooseCta: !ready || !user || (mine.invites !== null && mine.invites.length === 0) || mine.error,
  }
}
