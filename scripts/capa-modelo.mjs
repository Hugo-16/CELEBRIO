/**
 * Fotografa a capa do convite de exemplo e grava a miniatura do modelo (PNG).
 * Rode com o site no ar (npm run preview) e converta para WebP:
 *   node scripts/capa-modelo.mjs http://localhost:4173/ casamento laco-cetim capa.png
 *   cwebp -q 84 capa.png -o src/assets/convites/laco-cetim/capa.webp
 */
import { chromium } from '@playwright/test'

const [site, category, id, out] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2, locale: 'pt-BR' })
await page.goto(`${site}#/convites/${category}`)
const screen = page.locator('.tcard', { has: page.locator(`#modelo-${id}`) }).locator('.tscreen')
await screen.getByRole('button', { name: 'Pular' }).click()
await screen.locator('.vopen').waitFor({ state: 'detached' })
await screen.locator('.iv__scroll.is-open').waitFor()
// só a capa: sem os botões por cima dela
await page.addStyleTag({ content: '.phone__screen { border-radius: 0 !important } .phone__island, .iv__top, .iv-nav, .iv-cover__cue, .pbar { visibility: hidden !important }' })
await page.waitForTimeout(2500)
await screen.screenshot({ path: out })
await browser.close()
