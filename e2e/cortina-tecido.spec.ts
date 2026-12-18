import { expect, test, type Page } from '@playwright/test'
import { collectErrors } from './helpers'

/**
 * Cortina de tecido (glicinias.html?efeito=cortina): pano Verlet em WebGL
 * (PixiJS) com a foto do veludo, dobras no shader e abertura que tira a
 * cortina inteira de cena.
 */

test.use({
  launchOptions: {
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
  deviceScaleFactor: 1,
})

const URL = 'glicinias.html?efeito=cortina&painel=0'

/* eslint-disable @typescript-eslint/no-explicit-any */
async function ready(page: Page, url = URL) {
  await page.goto(url)
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__fabricCurtain), {
      timeout: 20_000,
    })
    .toBe(true)
  await page.evaluate(() => (window as any).__fabricCurtain.setParams({ breeze: 0 }))
}

/** avança `seconds` de física sem desenhar */
const advance = (page: Page, seconds: number) =>
  page.evaluate((sec) => {
    const e = (window as any).__fabricCurtain
    e.stop()
    e.simulate(Math.round(sec * 120), performance.now() + 60_000)
    e.start()
  }, seconds)

const energy = (page: Page) => page.evaluate(() => (window as any).__fabricCurtain.panels.reduce((s: number, v: any) => s + v.cloth.energy(), 0))

const stretch = (page: Page) => page.evaluate(() => Math.max(...(window as any).__fabricCurtain.panels.map((v: any) => v.cloth.stretch())))

test('o pano reage ao dedo, não estica e volta ao repouso', async ({ page }) => {
  const errors = collectErrors(page)
  await ready(page)
  await advance(page, 2)
  const calm = await energy(page)
  const box = page.viewportSize()!
  await page.mouse.move(40, box.height * 0.6)
  for (let i = 1; i <= 12; i++) await page.mouse.move(40 + i * 25, box.height * 0.6 + Math.sin(i) * 15)
  await expect.poll(() => energy(page)).toBeGreaterThan(calm + 0.5)
  expect(await stretch(page)).toBeLessThan(1.06)
  await page.mouse.move(box.width / 2, 2)
  await advance(page, 6)
  expect(await energy(page)).toBeLessThan(0.05)
  expect(errors).toEqual([])
})

test('abre, a cortina sai de cena e revela o convite', async ({ page }) => {
  const errors = collectErrors(page)
  await ready(page)
  // o centro da tela começa coberto pelo pano
  const covered = await page.evaluate(() => {
    const e = (window as any).__fabricCurtain
    const W = window.innerWidth
    return e.panels.some((v: any) => Array.from(v.cloth.pinX as Float32Array).some((x) => Math.abs(x - W / 2) < W * 0.1))
  })
  expect(covered).toBe(true)
  await page.getByRole('button', { name: 'Toque para abrir' }).click()
  await expect(page.getByTestId('fabric-curtain')).toHaveCount(0, {
    timeout: 20_000,
  })
  await expect(page.getByTestId('convite')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Helena/ })).toBeVisible()
  expect(errors).toEqual([])
})

test('aberta, as argolas e todo o pano saem da tela', async ({ page }) => {
  await ready(page)
  await page.evaluate(() => (window as any).__fabricCurtain.setOpening(1, 1))
  await advance(page, 4)
  const res = await page.evaluate(() => {
    const e = (window as any).__fabricCurtain
    const W = window.innerWidth
    return {
      clear: e.isClear(),
      sides: e.panels.map((v: any) => {
        const xs = Array.from(v.cloth.x as Float32Array)
        return { side: v.side, min: Math.min(...xs), max: Math.max(...xs), W }
      }),
    }
  })
  expect(res.clear).toBe(true)
  for (const r of res.sides) {
    // cada metade sai pelo seu lado
    if (r.side < 0) expect(r.max).toBeLessThan(0)
    else expect(r.min).toBeGreaterThan(r.W)
  }
})

test('painel troca o efeito, o varão e a cor sem erros', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('glicinias.html')
  await page.getByRole('button', { name: 'Cortina de tecido' }).click()
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__fabricCurtain), {
      timeout: 20_000,
    })
    .toBe(true)
  await expect(page).toHaveURL(/efeito=cortina/)
  const panel = page.getByTestId('fabric-panel')
  if (!(await panel.isVisible())) await page.getByRole('button', { name: 'Ajustes' }).click()
  await page.getByRole('button', { name: 'Azul-marinho' }).click()
  await page.getByRole('button', { name: 'Sem varão' }).click()
  const p = await page.evaluate(() => (window as any).__fabricCurtain.params)
  expect(p).toMatchObject({ color: '#1b2a55', rod: 'nenhum' })
  expect(p).not.toHaveProperty('tieback')
  await page.getByRole('button', { name: 'Glicínias' }).click()
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__floralCurtain), {
      timeout: 20_000,
    })
    .toBe(true)
  expect(errors).toEqual([])
})
