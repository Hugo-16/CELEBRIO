import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'

/** Convite das glicínias (página isolada): a cortina abre e só então o cetim se desamassa. */
test('a cortina de glicínias abre e revela o convite bordado', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('convite-glicinias.html')
  await expect(page.locator('[data-testid="floral-curtain"][data-loaded]')).toBeVisible()
  // o cetim espera franzido atrás das flores
  await expect(page.locator('.cg-pano.is-franzido')).toBeAttached()
  await expect(page.locator('.cg-capa.is-aberta')).toHaveCount(0)

  await page.getByRole('button', { name: 'Toque para entrar' }).click()
  await expect(page.locator('[data-testid="floral-curtain"]')).toHaveCount(0)
  await expect(page.locator('.cg-pano.is-pronto')).toBeAttached()
  await expect(page.locator('.cg-cidade')).toHaveCSS('opacity', '1')

  // tela interna: textos no HTML, tudo bordado, nenhum botão e nada passando da largura
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Helena\s*&\s*Rafael/)
  await expect(page.locator('.cg-bordado:not(.is-bordado)')).toHaveCount(0)
  await expect(page.getByRole('button')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(errors).toEqual([])
})
