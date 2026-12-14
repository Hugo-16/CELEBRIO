// Radar de uso do Supabase (roda todo dia no GitHub Actions: .github/workflows/radar-supabase.yml).
// Pergunta os números à Edge Function usage-report, compara com os limites do
// plano grátis e, se algum passar de ALERT_AT (padrão 50%), abre ou atualiza um
// aviso (issue) no GitHub atribuído ao dono do repositório.
//
// Variáveis: SUPABASE_URL, RADAR_TOKEN, GITHUB_TOKEN, GITHUB_REPOSITORY,
// ALERT_AT (0,5), LIMIT_DB_MB (500), LIMIT_STORAGE_MB (1024), LIMIT_MAU (50000), ASSIGNEE.
import { appendFileSync } from 'node:fs'

const env = process.env
const MB = 1024 * 1024
const alertAt = Number(env.ALERT_AT || 0.5)
const LABEL = 'radar-supabase'

function summary(md) {
  console.log(md)
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, md + '\n')
}

if (!env.SUPABASE_URL || !env.RADAR_TOKEN) {
  summary('Radar desligado: falta a variável VITE_SUPABASE_URL ou o segredo RADAR_TOKEN (ver docs/CONFIGURAR.md, passo 8).')
  process.exit(0)
}

const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/functions/v1/usage-report`, {
  method: 'POST',
  headers: { 'x-radar-token': env.RADAR_TOKEN },
})
if (!res.ok) {
  console.error(`usage-report respondeu ${res.status}: ${await res.text()}`)
  process.exit(1)
}
const u = await res.json()

const fmtMB = (b) => `${(b / MB).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
const rows = [
  { name: 'Banco de dados', used: u.db_bytes, limit: Number(env.LIMIT_DB_MB || 500) * MB, fmt: fmtMB },
  { name: 'Fotos e arquivos (Storage)', used: u.storage_bytes, limit: Number(env.LIMIT_STORAGE_MB || 1024) * MB, fmt: fmtMB },
  {
    name: 'Usuários ativos no mês',
    used: u.mau,
    limit: Number(env.LIMIT_MAU || 50000),
    fmt: (n) => Number(n).toLocaleString('pt-BR'),
  },
].map((r) => ({ ...r, pct: r.limit ? r.used / r.limit : 0 }))

const pct = (p) => `${(p * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
const table = [
  '| Item | Uso | Limite grátis | % |',
  '| --- | --- | --- | --- |',
  ...rows.map((r) => `| ${r.name} | ${r.fmt(r.used)} | ${r.fmt(r.limit)} | ${r.pct >= alertAt ? '**' + pct(r.pct) + '** ⚠️' : pct(r.pct)} |`),
].join('\n')
const extra = `Contas: ${u.users} · convites: ${u.invites} (pagos: ${u.paid_invites}) · convidados: ${u.guests}`

summary(`## Radar do Supabase\n\n${table}\n\n${extra}\n`)

const over = rows.filter((r) => r.pct >= alertAt)
if (!over.length) process.exit(0)

// --- aviso no GitHub ---
const repo = env.GITHUB_REPOSITORY
const gh = async (path, init = {}) => {
  const r = await fetch(`${env.GITHUB_API_URL || 'https://api.github.com'}/repos/${repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (!r.ok) throw new Error(`GitHub ${path}: ${r.status} ${await r.text()}`)
  return r.json()
}

const today = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
const body = [
  `O uso do plano grátis do Supabase passou de ${pct(alertAt)} em: **${over.map((r) => r.name).join(', ')}**.`,
  '',
  table,
  '',
  extra,
  '',
  'Sugestão: avaliar o plano **Pro** (US$ 25/mês por organização, com bem mais espaço) em',
  'Supabase › Organization › Billing. Confira os limites atuais em https://supabase.com/pricing.',
  '',
  `_Medido em ${today} pelo radar diário (.github/workflows/radar-supabase.yml)._`,
].join('\n')

const open = await gh(`/issues?state=open&labels=${LABEL}&per_page=1`)
if (open.length) {
  await gh(`/issues/${open[0].number}/comments`, { method: 'POST', body: JSON.stringify({ body }) })
  console.log(`Aviso atualizado: #${open[0].number}`)
} else {
  // cria a etiqueta na primeira vez (se já existir, o GitHub recusa e seguimos)
  await gh('/labels', { method: 'POST', body: JSON.stringify({ name: LABEL, color: 'b60205' }) }).catch(() => {})
  const issue = await gh('/issues', {
    method: 'POST',
    body: JSON.stringify({
      title: `Supabase: uso acima de ${pct(alertAt)} do plano grátis`,
      body,
      labels: [LABEL],
      assignees: env.ASSIGNEE ? [env.ASSIGNEE] : [],
    }),
  })
  console.log(`Aviso aberto: #${issue.number}`)
}
