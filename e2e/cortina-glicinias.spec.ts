import { expect, test, type Page } from '@playwright/test'
import { collectErrors } from './helpers'

/**
 * Cortina de glicínias (página isolada glicinias.html): WebGL (PixiJS) com
 * fotos dos ramos deformadas pela física, toque local que depende da
 * velocidade, retorno ao repouso, abertura e responsividade.
 */

// WebGL em Chromium sem GPU (CI): SwiftShader. Sem GPU cada quadro é lento e a
// física anda em câmera lenta; por isso os testes de "voltar ao repouso" avançam
// a simulação direto (passos fixos de 1/120 s), sem depender do relógio.
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }, deviceScaleFactor: 1 })

const URL = 'glicinias.html?painel=0'

/* eslint-disable @typescript-eslint/no-explicit-any */
const eng = (page: Page) => page.evaluate(() => !!(window as any).__floralCurtain)

/** espera o motor e desliga a brisa, para medir só o efeito do dedo/mouse */
async function ready(page: Page) {
  await page.goto(URL)
  await expect.poll(() => eng(page), { timeout: 20_000 }).toBe(true)
  await page.evaluate(() => (window as any).__floralCurtain.setParams({ breeze: 0 }))
  await page.waitForTimeout(400)
}

/** avança `seconds` de física sem desenhar (pausa o laço enquanto isso) */
const advance = (page: Page, seconds: number) =>
  page.evaluate((sec) => {
    const e = (window as any).__floralCurtain
    e.stop()
    e.simulate(Math.round(sec * 120), performance.now() + 60_000)
    e.start()
  }, seconds)

/** ramo da camada do meio mais próximo de x */
const branchNear = (page: Page, x: number) =>
  page.evaluate((x) => {
    const s = (window as any).__floralCurtain.sim
    let best = -1
    let bd = 1e9
    for (let i = 0; i < s.branches; i++) {
      if (s.layer[i] !== 1) continue
      const d = Math.abs(s.restX[i] - x)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return best
  }, x)

/** maior afastamento lateral de um ramo em relação ao ponto de fixação, e em qual ponto */
const sway = (page: Page, b: number) =>
  page.evaluate((b) => {
    const s = (window as any).__floralCurtain.sim
    let m = 0
    for (let j = 1; j < s.nodes; j++) m = Math.max(m, Math.abs(s.x[b * s.nodes + j] - s.anchorX[b]))
    return m
  }, b)

/** energia de movimento de toda a cortina */
const energy = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__floralCurtain.sim
    let e = 0
    for (let i = 0; i < s.x.length; i++) e += (s.x[i] - s.px[i]) ** 2 + (s.y[i] - s.py[i]) ** 2
    return e
  })

/** pior razão comprimento atual / comprimento do ramo (1 = não esticou; até 5% num passo brusco é invisível) */
const stretch = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__floralCurtain.sim
    let worst = 0
    for (let b = 0; b < s.branches; b++) {
      let len = 0
      for (let j = 1; j < s.nodes; j++) {
        const i = b * s.nodes + j
        len += Math.hypot(s.x[i] - s.x[i - 1], s.y[i] - s.y[i - 1])
      }
      worst = Math.max(worst, len / ((s.nodes - 1) * s.seg[b]))
    }
    return worst
  })

test.describe('celular', () => {
  test('flores em WebGL, 3 camadas, toque local sem rolar a página', async ({ page, context }) => {
    const errors = collectErrors(page)
    await ready(page)

    // um único <canvas> WebGL; nada de milhares de elementos HTML
    await expect(page.locator('[data-testid=floral-curtain] canvas')).toHaveCount(1)
    expect(await page.locator('[data-testid=floral-curtain] *').count()).toBeLessThan(100)
    await expect(page.getByRole('button', { name: 'Toque para entrar' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'H & R' })).toBeVisible()
    const stats = await page.evaluate(() => (window as any).__floralCurtain.stats())
    expect(stats.renderer).toBe('webgl')
    // fundo, meio e frente
    expect(stats.branches[0]).toBeGreaterThan(5)
    expect(stats.branches[1]).toBeGreaterThan(4)
    expect(stats.branches[2]).toBeGreaterThan(0)
    expect(stats.dpr).toBeLessThanOrEqual(2)

    const near = await branchNear(page, 80)
    const far = await branchNear(page, 340)
    expect(await sway(page, near)).toBeLessThan(1.5)

    // dedo passando na esquerda
    const cdp = await context.newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 20, y: 300 }] })
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 20 + i * 9, y: 300 + i * 2 }] })
      await page.waitForTimeout(16)
    }
    const nearSway = await sway(page, near)
    const farSway = await sway(page, far)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    expect(nearSway).toBeGreaterThan(4)
    expect(farSway).toBeLessThan(1.5)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    // as fotos não esticam: o esqueleto mantém o comprimento
    expect(await stretch(page)).toBeLessThanOrEqual(1.05)
    // e o ramo volta sozinho ao repouso
    await advance(page, 8)
    expect(await sway(page, near)).toBeLessThan(3)

    expect(errors).toEqual([])
  })

  test('abre o convite: a cortina se afasta do centro, a física para e o convite aparece', async ({ page }) => {
    const errors = collectErrors(page)
    await ready(page)
    const content = page.getByTestId('convite')
    await expect(page.locator('html')).toHaveClass(/ifc-locked/)
    await expect(content.locator('..')).toHaveAttribute('inert', '')

    await page.getByRole('button', { name: 'Toque para entrar' }).click()
    const center = await branchNear(page, 206)
    await expect
      .poll(() =>
        page.evaluate((b) => {
          const s = (window as any).__floralCurtain?.sim
          return s ? Math.abs(s.anchorX[b] - s.restX[b]) : 999
        }, center),
      )
      .toBeGreaterThan(20)

    await expect(page.getByTestId('floral-curtain')).toHaveCount(0, { timeout: 30_000 })
    expect(await page.evaluate(() => (window as any).__floralCurtain)).toBeNull()
    await expect(page.locator('html')).not.toHaveClass(/ifc-locked/)
    await expect(content.getByRole('heading', { name: /Helena/ })).toBeVisible()
    await expect(content.locator('..')).not.toHaveAttribute('inert', '')
    expect(errors).toEqual([])
  })

  test('movimento reduzido: sem brisa e abertura por esmaecimento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(URL)
    await expect.poll(() => eng(page), { timeout: 20_000 }).toBe(true)
    await page.waitForTimeout(600)
    expect(await energy(page)).toBeLessThan(0.05)
    await page.getByRole('button', { name: 'Toque para entrar' }).click()
    await expect(page.getByTestId('floral-curtain')).toHaveCount(0, { timeout: 15_000 })
    await expect(page.getByTestId('convite').getByRole('heading', { name: /Helena/ })).toBeVisible()
  })

  test('responsivo: girar o celular remonta a cortina na nova largura', async ({ page }) => {
    await ready(page)
    const spread = () =>
      page.evaluate(() => {
        const s = (window as any).__floralCurtain.sim
        let min = 1e9
        let max = -1e9
        for (let b = 0; b < s.branches; b++) {
          if (s.layer[b] !== 1) continue
          min = Math.min(min, s.restX[b])
          max = Math.max(max, s.restX[b])
        }
        return [min, max]
      })
    const [a0, b0] = await spread()
    expect(a0).toBeLessThan(60)
    expect(b0).toBeGreaterThan(412 - 60)
    await page.setViewportSize({ width: 839, height: 412 })
    await expect.poll(async () => (await spread())[1], { timeout: 5_000 }).toBeGreaterThan(839 - 80)
  })
})

test.describe('computador', () => {
  test.use({ viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 })

  test('mouse afasta os ramos, a velocidade conta e as pontas balançam mais', async ({ page }) => {
    const errors = collectErrors(page)
    await ready(page)
    const near = await branchNear(page, 300)
    const far = await branchNear(page, 1100)

    await page.mouse.move(240, 420)
    await page.mouse.move(360, 430, { steps: 10 })
    await page.waitForTimeout(60)
    expect(await sway(page, near)).toBeGreaterThan(4)
    expect(await sway(page, far)).toBeLessThan(1.5)

    // as pontas (embaixo) se movem mais que o alto do ramo
    const [top, tip] = await page.evaluate((b) => {
      const s = (window as any).__floralCurtain.sim
      const i = (j: number) => b * s.nodes + j
      return [Math.abs(s.x[i(2)] - s.anchorX[b]), Math.abs(s.x[i(s.nodes - 1)] - s.anchorX[b])]
    }, near)
    expect(tip).toBeGreaterThan(top)

    // passar rápido sacode mais do que devagar
    await page.mouse.move(683, 790)
    await advance(page, 10)
    expect(await energy(page)).toBeLessThan(0.5)
    await page.mouse.move(600, 380)
    await page.mouse.move(760, 380, { steps: 40 })
    await page.waitForTimeout(60)
    const slow = await energy(page)
    await page.mouse.move(683, 790)
    await advance(page, 10)
    expect(await energy(page)).toBeLessThan(0.5)
    await page.mouse.move(600, 380)
    await page.mouse.move(760, 380, { steps: 3 })
    await page.waitForTimeout(60)
    const fast = await energy(page)
    expect(fast).toBeGreaterThan(slow)

    expect(await stretch(page)).toBeLessThanOrEqual(1.05)
    expect(errors).toEqual([])
  })

  test('painel de desenvolvimento ajusta a cortina em tempo real', async ({ page }) => {
    await page.goto('glicinias.html')
    await expect.poll(() => eng(page), { timeout: 20_000 }).toBe(true)
    await expect(page.getByTestId('fcdev-stats')).toContainText('ramos')
    const row = page.locator('label', { hasText: /^Quantidade de ramos/ })
    await row.getByRole('checkbox').uncheck()
    await row.getByRole('slider').fill('20')
    await expect.poll(() => page.evaluate(() => (window as any).__floralCurtain.stats().branches[1])).toBe(20)
    // os outros controles pedidos existem
    for (const label of ['Densidade das flores', 'Comprimento dos ramos', 'Brisa', 'Gravidade', 'Elasticidade', 'Amortecimento', 'Raio de interação', 'Profundidade', 'Iluminação', 'Duração da abertura'])
      await expect(page.locator('label', { hasText: label }).getByRole('slider')).toBeVisible()
    // abertura curta pelo próprio painel. Sem GPU (CI) cada quadro da cortina
    // leva segundos e atrasa o relógio da página; aqui só importa o fluxo
    // abrir/fechar do painel (a animação da abertura tem teste próprio), então o
    // desenho é pausado antes de abrir.
    await page.locator('label', { hasText: 'Duração da abertura' }).getByRole('slider').fill('0.8')
    await page.evaluate(() => (window as any).__floralCurtain.stop())
    await page.getByRole('button', { name: 'Abrir', exact: true }).click()
    await expect(page.getByTestId('floral-curtain')).toHaveCount(0, { timeout: 30_000 })
    await page.getByRole('button', { name: 'Fechar de novo' }).click()
    await expect(page.getByTestId('floral-curtain')).toHaveCount(1)
  })
  test('cor das flores: o seletor tinge só as pétalas e o branco tira o filtro', async ({ page }) => {
    await page.goto('glicinias.html')
    await expect.poll(() => eng(page), { timeout: 20_000 }).toBe(true)
    const tint = () =>
      page.evaluate(() => {
        const e = (window as any).__floralCurtain
        return { color: e.params.flowerColor, filters: e.stage.filters?.length ?? 0 }
      })
    expect(await tint()).toEqual({ color: '#ffffff', filters: 0 })
    await page.getByRole('button', { name: 'Lilás' }).click()
    await expect.poll(tint).toEqual({ color: '#b49bd8', filters: 1 })
    await expect(page.getByRole('button', { name: 'Lilás' })).toHaveAttribute('aria-pressed', 'true')
    // seletor livre (RGB)
    await page.getByLabel('Cor das flores').fill('#e05a7a')
    await expect.poll(tint).toEqual({ color: '#e05a7a', filters: 1 })
    await page.getByRole('button', { name: 'Branco natural' }).click()
    await expect.poll(tint).toEqual({ color: '#ffffff', filters: 0 })
  })
})
