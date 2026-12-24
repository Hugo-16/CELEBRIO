/**
 * Fotografa o rascunho de um modelo, para mostrar sem precisar abrir o navegador.
 * Não gera nenhuma imagem de IA. Rode na raiz do repositório:
 *   node .agents/skills/convites-casamento/scripts/fotografar-rascunho.mjs <id>[/ficha-b]
 * Saída: modelos/<id>/rascunhos/<ficha>-{abertura,mapa,lista}.png
 * Na primeira vez pode pedir: npx playwright install chromium
 */
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const alvo = process.argv[2]
if (!alvo) throw new Error('Diga qual ficha: node fotografar-rascunho.mjs <id>[/ficha-b]')
const [id, ficha = 'ficha'] = alvo.split('/')
const pasta = `modelos/${id}/rascunhos`

const servidor = await createServer({ server: { port: 5188 }, logLevel: 'error' })
let navegador
try {
  await servidor.listen()
  navegador = await chromium.launch()
  const pagina = await navegador.newPage({ viewport: { width: 1180, height: 1000 }, deviceScaleFactor: 2, locale: 'pt-BR' })
  const erros = []
  pagina.on('pageerror', (e) => erros.push(e.message))
  await pagina.goto(`${servidor.resolvedUrls.local[0]}rascunho.html?ficha=${encodeURIComponent(`${id}/${ficha}`)}`)
  await pagina.locator('[data-pronto]').waitFor({ timeout: 30_000 }).catch(() => {
    throw new Error(`O rascunho não abriu. ${erros[0] ?? `Confira se modelos/${id}/${ficha}.json existe.`}`)
  })
  await pagina.waitForTimeout(3500) // rolagem de cada celular até a sua seção
  mkdirSync(pasta, { recursive: true })
  for (const parte of ['abertura', 'mapa', 'lista']) {
    const saida = `${pasta}/${ficha}-${parte}.png`
    await pagina.locator(`#${parte}`).screenshot({ path: saida })
    console.log(saida)
  }
} finally {
  await navegador?.close()
  await servidor.close()
}
