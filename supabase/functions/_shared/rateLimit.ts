// Limite de requisições das funções do servidor (contador em public.rate_limits).
import { createClient } from 'npm:@supabase/supabase-js@2'

const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

/** IP de quem chamou, como o Supabase repassa. */
export const clientIp = (req: Request) =>
  req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'desconhecido'

/**
 * Soma 1 no contador `key` e diz se ainda está dentro de `limit` por `windowSeconds`.
 * Se o banco não responder, deixa passar (melhor do que derrubar o pagamento).
 */
export async function allow(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await admin().rpc('hit_rate_limit', { p_key: key, p_limit: limit, p_window_seconds: windowSeconds })
  return error ? true : data !== false
}
