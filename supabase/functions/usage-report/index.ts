// Radar de uso: devolve os números do plano grátis (banco, fotos, usuários ativos)
// para o GitHub Actions, que avisa quando algum passar do limite de alerta.
// Não usa login: quem chama manda o cabeçalho x-radar-token, igual ao segredo
// RADAR_TOKEN (supabase secrets set RADAR_TOKEN=...). O mesmo valor fica no
// GitHub em Settings › Secrets › Actions › RADAR_TOKEN. Esse token só lê números.
// Deploy: supabase functions deploy usage-report --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** Comparação em tempo constante, para não vazar o token pelo tempo de resposta */
function sameSecret(a: string, b: string) {
  const x = new TextEncoder().encode(a)
  const y = new TextEncoder().encode(b)
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405)
  const expected = Deno.env.get('RADAR_TOKEN') ?? ''
  if (expected.length < 24) return json({ error: 'not-configured' }, 503)
  if (!sameSecret(req.headers.get('x-radar-token') ?? '', expected)) return json({ error: 'unauthorized' }, 401)

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })
  const { data, error } = await admin.rpc('usage_report')
  if (error) return json({ error: 'report' }, 500)
  return json(data)
})
