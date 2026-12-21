import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'

test('festa infantil aparece entre os eventos e leva ao convite sob medida', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('#/convites')
  await expect(page.locator('.ecard', { hasText: 'Festa infantil' })).toContainText('Em breve')

  await page.goto('#/convites/festa-infantil')
  await expect(page.locator('.flow__empty')).toContainText('convites de festa infantil')
  await page.getByRole('link', { name: /Peça um convite sob medida/ }).click()
  await expect(page).toHaveURL(/#sob-medida$/)
  await expect(page.locator('#sob-medida')).toBeInViewport()

  expect(errors).toEqual([])
})

test('convite sob medida: valor, o que inclui e contato na língua da pessoa', async ({ page }) => {
  await page.goto('#inicio')
  const section = page.locator('#sob-medida')
  await expect(section.locator('.custom-invite__price')).toHaveText(/R\$\s298,70/)
  await expect(section).toContainText('Confirmação de presença, sem pagar à parte')
  // vem depois dos modelos e do passo a passo
  const order = await page.locator('main > section').evaluateAll((els) => els.map((el) => el.id))
  expect(order.indexOf('sob-medida')).toBeGreaterThan(order.indexOf('como-funciona'))
  // sem WhatsApp configurado, o contato é por e-mail, com a mensagem pronta
  const cta = section.locator('.custom-invite__cta')
  await expect(cta).toHaveAttribute('href', /^mailto:.+subject=Quero%20um%20convite%20sob%20medida&body=Ol%C3%A1/)

  await page.goto('?lang=en#inicio')
  await expect(cta).toHaveAttribute('href', /body=Hello/)
})
