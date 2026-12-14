// Tradução automática dos textos do convite (DeepL).
// Segredo necessário: DEEPL_API_KEY (chave grátis termina em ":fx").
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'
import { allow, clientIp } from '../_shared/rateLimit.ts'

const TARGET: Record<string, string> = { 'pt-BR': 'PT-BR', 'pt-PT': 'PT-PT', es: 'ES', en: 'EN-US', it: 'IT', fr: 'FR' }
const SOURCE: Record<string, string> = { 'pt-BR': 'PT', 'pt-PT': 'PT', es: 'ES', en: 'EN', it: 'IT', fr: 'FR' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const auth = req.headers.get('Authorization') ?? ''
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: user } = await sb.auth.getUser()
  if (!user?.user) return json({ error: 'unauthorized' }, 401)
  // até 30 traduções por hora por conta e 60 por hora por IP
  if (!(await allow(`user:${user.user.id}:translate`, 30, 3600)) || !(await allow(`ip:${clientIp(req)}:translate`, 60, 3600)))
    return json({ error: 'rate-limited' }, 429)

  // só quem já tem um convite pode gastar a cota da DeepL
  const { data: own } = await sb.from('invites').select('id').limit(1)
  if (!own?.length) return json({ error: 'forbidden' }, 403)

  const body = (await req.json().catch(() => null)) as { texts?: unknown; from?: string; to?: string } | null
  const { texts, from = '', to = '' } = body ?? {}
  if (!Array.isArray(texts) || !texts.length || texts.length > 200 || !Object.hasOwn(TARGET, to) || !Object.hasOwn(SOURCE, from)) return json({ error: 'invalid' }, 400)
  if (texts.reduce((n, t) => n + String(t).length, 0) > 40000) return json({ error: 'too-long' }, 413)

  const key = Deno.env.get('DEEPL_API_KEY')
  if (!key) return json({ error: 'missing-key' }, 500)
  const host = key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com'
  const res = await fetch(`${host}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texts.map(String), source_lang: SOURCE[from], target_lang: TARGET[to], preserve_formatting: true }),
  })
  if (!res.ok) return json({ error: 'deepl', status: res.status }, 502)
  const out = (await res.json()) as { translations: { text: string }[] }
  return json({ texts: out.translations.map((t) => t.text) })
})
