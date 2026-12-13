import type { Backend } from './backend'
import { createDemoBackend } from './demo'
import { createSupabaseBackend } from './supabase'

export * from './types'
export type { Backend, NewInviteInput } from './backend'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY definidos (arquivo .env ou
 * variáveis do GitHub Actions), o site usa o Supabase. Sem eles, entra no
 * modo demonstração, que guarda tudo só neste navegador.
 */
export const backend: Backend = url && key ? createSupabaseBackend(url, key) : createDemoBackend()
export const isDemo = backend.mode === 'demo'
