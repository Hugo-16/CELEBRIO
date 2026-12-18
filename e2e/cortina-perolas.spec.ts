import { expect, test, type Page } from '@playwright/test'
import { collectErrors } from './helpers'

/**
 * Cortina de pérolas (página isolada cortina.html): física real no navegador,
 * toque local, celular sem rolagem acidental e abertura do convite.
 */

const URL = 'cortina.html?painel=0'

/** espera o motor e desliga a brisa, para medir só o efeito do dedo/mouse */
async function ready(page: Page) {
  await page.goto(URL)
  await page.waitForFunction(() => !!(window as unknown as { __pearlCurtain?: unknown }).__pearlCurtain)
  await page.evaluate(() => {
    const e = (window as any).__pearlCurtain
    e.setParams({ breeze: 0 })
  })
  await page.waitForTimeout(400)
}

/** fio da frente mais próximo de x (índice) */
const strandNear = (page: Page, x: number) =>
  page.evaluate((x) => {
    const s = (window as any).__pearlCurtain.sim
    let best = -1
    let bd = 1e9
    for (let i = 0; i < s.strands; i++) {
      if (s.layer[i] !== 1) continue
      const d = Math.abs(s.restX[i] - x)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return best
  }, x)

/** energia de movimento da cortina inteira (soma das velocidades ao quadrado) */
const energy = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__pearlCurtain.sim
    let e = 0
    for (let i = 0; i < s.x.length; i++) e += (s.x[i] - s.px[i]) ** 2 + (s.y[i] - s.py[i]) ** 2
    return e
  })

/** maior deslocamento lateral de um fio em relação ao repouso */
const sway = (page: Page, strand: number) =>
  page.evaluate((st) => {
    const s = (window as any).__pearlCurtain.sim
    let m = 0
    for (let j = 1; j < s.nodes; j++) m = Math.max(m, Math.abs(s.x[st * s.nodes + j] - s.anchorX[st]))
    return m
  }, strand)

test.describe('celular', () => {
  test('pérolas em canvas, sem rolagem e reação só onde o dedo passa', async ({ page, context }) => {
    const errors = collectErrors(page)
    await ready(page)

    // uma única camada <canvas>, nada de milhares de elementos HTML
    await expect(page.locator('[data-testid=pearl-curtain] canvas')).toHaveCount(1)
    const stats = await page.evaluate(() => (window as any).__pearlCurtain.stats())
    expect(stats.strands).toBeGreaterThan(20)
    expect(stats.pearls).toBeGreaterThan(1000)
    expect(stats.dpr).toBeLessThanOrEqual(2)

    const near = await strandNear(page, 90)
    const far = await strandNear(page, 360)
    expect(await sway(page, near)).toBeLessThan(1)

    // dedo arrastando devagar só na região da esquerda
    const cdp = await context.newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 60, y: 620 }] })
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 60 + i * 5, y: 620 + i }] })
      await page.waitForTimeout(16)
    }
    const nearSway = await sway(page, near)
    const farSway = await sway(page, far)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })

    expect(nearSway).toBeGreaterThan(3)
    expect(farSway).toBeLessThan(0.5)
    // a página não rolou com o arraste
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    // os fios preservam o comprimento e voltam ao repouso
    const len = await page.evaluate(() => {
      const s = (window as any).__pearlCurtain.sim
      let worst = 0
      for (let st = 0; st < s.strands; st++) {
        const a = st * s.nodes
        const b = a + s.nodes - 1
        const d = Math.hypot(s.x[b] - s.x[a], s.y[b] - s.y[a])
        worst = Math.max(worst, d / ((s.nodes - 1) * s.segment))
      }
      return worst
    })
    expect(len).toBeLessThanOrEqual(1.01)
    await expect.poll(() => sway(page, near), { timeout: 12_000 }).toBeLessThan(2)

    expect(errors).toEqual([])
  })

  test('abre o convite: a cortina se afasta, some e libera a rolagem', async ({ page }) => {
    const errors = collectErrors(page)
    await ready(page)
    const content = page.getByTestId('convite')
    await expect(page.locator('html')).toHaveClass(/ipc-locked/)
    // o conteúdo fica inerte enquanto a cortina está fechada
    await expect(content.locator('..')).toHaveAttribute('inert', '')

    await page.getByRole('button', { name: 'Toque para abrir' }).click()

    // começo da abertura: os fios do centro se afastam para as laterais
    const center = await strandNear(page, 206)
    await expect
      .poll(() => page.evaluate((st) => {
        const s = (window as any).__pearlCurtain?.sim
        return s ? Math.abs(s.anchorX[st] - s.restX[st]) : 999
      }, center))
      .toBeGreaterThan(20)

    // fim: cortina removida, recursos liberados, convite visível e rolável
    await expect(page.getByTestId('pearl-curtain')).toHaveCount(0, { timeout: 8_000 })
    expect(await page.evaluate(() => (window as any).__pearlCurtain)).toBeNull()
    await expect(page.locator('html')).not.toHaveClass(/ipc-locked/)
    await expect(content.getByRole('heading', { name: /Helena/ })).toBeVisible()
    await expect(content.locator('..')).not.toHaveAttribute('inert', '')
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100)

    expect(errors).toEqual([])
  })

  test('movimento reduzido: abre com um esmaecer simples', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await ready(page)
    await page.getByRole('button', { name: 'Toque para abrir' }).click()
    await expect(page.getByTestId('pearl-curtain')).toHaveCount(0, { timeout: 3_000 })
    await expect(page.getByTestId('convite').getByRole('heading', { name: /Helena/ })).toBeVisible()
  })
})

test.describe('computador', () => {
  test.use({ viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 })

  test('mouse empurra sem clicar e arrasta os fios', async ({ page }) => {
    const errors = collectErrors(page)
    await ready(page)
    const near = await strandNear(page, 300)
    const far = await strandNear(page, 1100)

    // passar o mouse (sem clicar) mexe só os fios do caminho
    await page.mouse.move(260, 500)
    await page.mouse.move(340, 510, { steps: 10 })
    await page.waitForTimeout(50)
    expect(await sway(page, near)).toBeGreaterThan(3)
    expect(await sway(page, far)).toBeLessThan(0.5)

    // movimento rápido sacode mais que o lento
    await page.mouse.move(10, 10)
    await expect.poll(() => energy(page), { timeout: 15_000 }).toBeLessThan(0.5)
    await page.mouse.move(640, 300)
    await page.mouse.move(760, 300, { steps: 30 })
    await page.waitForTimeout(60)
    const slow = await energy(page)
    await page.mouse.move(10, 10)
    await expect.poll(() => energy(page), { timeout: 15_000 }).toBeLessThan(0.5)
    await page.mouse.move(640, 300)
    await page.mouse.move(760, 300, { steps: 3 })
    await page.waitForTimeout(60)
    const fast = await energy(page)
    expect(fast).toBeGreaterThan(slow)

    // clicar e arrastar agarra uma pérola e leva o fio junto
    await page.mouse.move(10, 10)
    await page.waitForTimeout(500)
    // o motor pode ter baixado a qualidade (e refeito os fios) numa máquina lenta: busca o fio de novo
    const farNow = await strandNear(page, 1100)
    const grabX = await page.evaluate((st) => (window as any).__pearlCurtain.sim.restX[st], farNow)
    await page.mouse.move(grabX, 400)
    await page.mouse.down()
    expect(await page.evaluate(() => (window as any).__pearlCurtain.sim.grabbed)).toBeGreaterThanOrEqual(0)
    await page.mouse.move(grabX + 120, 420, { steps: 8 })
    await page.waitForTimeout(50)
    const pulled = await page.evaluate(() => {
      const s = (window as any).__pearlCurtain.sim
      return s.x[s.grabbed]
    })
    expect(pulled).toBeGreaterThan(grabX + 60)
    await page.mouse.up()
    expect(await page.evaluate(() => (window as any).__pearlCurtain.sim.grabbed)).toBe(-1)

    expect(errors).toEqual([])
  })

  test('painel de desenvolvimento ajusta a cortina em tempo real', async ({ page }) => {
    await page.goto('cortina.html')
    await page.waitForFunction(() => !!(window as any).__pearlCurtain)
    await expect(page.getByTestId('pcdev-stats')).toContainText('fios')
    const before = await page.evaluate(() => (window as any).__pearlCurtain.stats().strands)
    // desliga o automático e escolhe 40 fios
    const row = page.locator('label', { hasText: /^Fios/ })
    await row.getByRole('checkbox').uncheck()
    await row.getByRole('slider').fill('40')
    await expect.poll(() => page.evaluate(() => (window as any).__pearlCurtain.stats().strands)).toBe(40)
    expect(before).not.toBe(40)
    await page.getByRole('button', { name: 'Abrir', exact: true }).click()
    await expect(page.getByTestId('pearl-curtain')).toHaveCount(0, { timeout: 8_000 })
    await page.getByRole('button', { name: 'Fechar de novo' }).click()
    await expect(page.getByTestId('pearl-curtain')).toHaveCount(1)
  })
})
