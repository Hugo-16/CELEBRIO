import { expect, test, type Page } from '@playwright/test'
import { collectErrors } from './helpers'

/**
 * Convite "O Céu dos Sonhos" (página isolada ceu-dos-sonhos.html): o ursinho,
 * a nuvem e a lanterna são um único conjunto arrastável. Ao soltar, o conjunto
 * some num fade só, e a nuvem nunca é cortada, mascarada ou separada.
 */

const URL = 'ceu-dos-sonhos.html'

/** estado do conjunto: quantas nuvens, recortes e posição relativa das peças */
const snapshot = (page: Page) =>
  page.evaluate(() => {
    const g = document.querySelector<HTMLElement>('.group')!
    const clouds = [...document.querySelectorAll<HTMLElement>('.group-cloud')]
    const bear = document.querySelector<HTMLElement>('.group-bear')!
    const lamp = document.querySelector<HTMLElement>('.lantern-glow')!
    const cl = clouds[0]
    const cs = getComputedStyle(cl)
    return {
      clouds: clouds.length,
      mask: cs.maskImage || 'none',
      clip: cs.clipPath || 'none',
      cloudTransform: cs.transform,
      bearTransform: getComputedStyle(bear).transform,
      ownAnimations: cl.getAnimations().length + bear.getAnimations().length,
      bear: [bear.offsetLeft - cl.offsetLeft, bear.offsetTop - cl.offsetTop],
      lamp: [lamp.offsetLeft - cl.offsetLeft, lamp.offsetTop - cl.offsetTop],
      opacity: Number(getComputedStyle(g).opacity),
    }
  })

for (const [name, viewport] of [
  ['celular', { width: 390, height: 844 }],
  ['computador', { width: 1440, height: 900 }],
] as const) {
  test(`nuvem continua inteira ao arrastar e abrir (${name})`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize(viewport)
    await page.goto(URL)
    await expect(page.locator('.cover.is-ready')).toBeVisible()
    const start = await snapshot(page)
    expect(start.clouds).toBe(1)

    const box = (await page.locator('.group-cloud').boundingBox())!
    const sx = box.x + box.width / 2
    const sy = box.y + box.height * 0.6
    await page.mouse.move(sx, sy)
    await page.mouse.down()
    const samples = []
    for (let k = 1; k <= 10; k++) {
      await page.mouse.move(sx - k * 18, sy - k * 22)
      samples.push(await snapshot(page))
    }
    await page.mouse.up()
    for (let k = 0; k < 14; k++) {
      samples.push(await snapshot(page))
      await page.waitForTimeout(80)
    }

    let prev = 1
    for (const s of samples) {
      expect(s.clouds).toBe(1)
      expect(s.mask).toBe('none')
      expect(s.clip).toBe('none')
      expect(s.cloudTransform).toBe('none')
      expect(s.bearTransform).toBe('none')
      expect(s.ownAnimations).toBe(0)
      expect(s.bear).toEqual(start.bear)
      expect(s.lamp).toEqual(start.lamp)
      expect(s.opacity).toBeLessThanOrEqual(prev + 0.001)
      prev = s.opacity
    }

    // o convite aparece e a capa sai de cena
    await expect(page.locator('.cover')).toHaveCount(0)
    await expect(page.getByText('Uma doce espera')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('um toque sem arraste não abre o convite', async ({ page }) => {
  await page.goto(URL)
  await expect(page.locator('.cover.is-ready')).toBeVisible()
  const box = (await page.locator('.group-cloud').boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.6)
  await page.waitForTimeout(1800)
  await expect(page.locator('.cover')).toHaveCount(1)
})

test('primeira tela: frase poética no topo, instrução perto do ursinho, com margens seguras', async ({ page }) => {
  for (const viewport of [
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 375, height: 667 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto(URL)
    await expect(page.locator('.cover.is-ready')).toBeVisible()
    const title = (await page.locator('.cover-title').boundingBox())!
    const hint = (await page.locator('.hint-text').boundingBox())!
    const bear = (await page.locator('.group-bear').boundingBox())!
    await expect(page.locator('.cover-title')).toHaveText('Um segredinho no céu...')
    await expect(page.locator('.hint-line')).toHaveText(['Arraste e solte o ursinho', 'para descobrir!'])
    // ordem: título → instrução → ursinho
    expect(title.y + title.height).toBeLessThan(hint.y)
    expect(hint.y + hint.height).toBeLessThan(bear.y)
    // margens laterais seguras e centralização real
    for (const b of [title, hint]) {
      expect(b.x).toBeGreaterThanOrEqual(24)
      expect(viewport.width - (b.x + b.width)).toBeGreaterThanOrEqual(24)
      expect(Math.abs(b.x + b.width / 2 - viewport.width / 2)).toBeLessThan(2)
    }
    // instrução sem itálico; título em fonte script
    expect(await page.locator('.hint-text').evaluate((e) => getComputedStyle(e).fontStyle)).toBe('normal')
    expect(await page.locator('.cover-title').evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Allura')
  }
})
