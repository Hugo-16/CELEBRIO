import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, readDb } from './helpers'

/** LGPD: páginas legais, aviso de cookies e "Meus dados" (cópia e exclusão da conta) */
test('privacidade, termos e aviso de cookies', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('#/privacidade')
  await expect(page.getByRole('heading', { level: 1, name: 'Política de Privacidade' })).toBeVisible()
  // dados da empresa vazios simplesmente não aparecem (nem marcador, nem dado inventado)
  const body = page.locator('.legal')
  await expect(body).not.toContainText('CNPJ')
  await expect(body).not.toContainText('a preencher')
  await expect(body).not.toContainText('[[')
  await expect(body).not.toContainText('{')

  const notice = page.getByRole('region', { name: 'Aviso de cookies' })
  await expect(notice).toBeVisible()
  await notice.getByRole('button', { name: 'Entendi' }).click()
  await expect(notice).toBeHidden()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(notice).toBeHidden()

  // rodapé leva aos termos
  await page.locator('.footer').getByRole('link', { name: 'Termos de Uso' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Termos de Uso' })).toBeVisible()

  // outro idioma
  await page.goto('?lang=en#/termos')
  await expect(page.getByRole('heading', { level: 1, name: 'Terms of Use' })).toBeVisible()
  expect(errors).toEqual([])
})

test('Meus dados: baixar cópia e excluir a conta', async ({ page }) => {
  const errors = collectErrors(page)
  await createInviteThroughWizard(page, { email: 'lgpd@teste.com' })
  expect((await readDb(page)).invites.length).toBe(1)

  await page.goto('#/minha-conta')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar cópia' }).click()
  expect((await download).suggestedFilename()).toMatch(/^celebrio-meus-dados-.*\.json$/)

  const del = page.getByRole('button', { name: 'Excluir minha conta' })
  await expect(del).toBeDisabled()
  await page.locator('.account__input').fill('excluir')
  await del.click()
  await expect(page.getByText('Sua conta e seus dados foram excluídos.')).toBeVisible()
  expect((await readDb(page)).invites.length).toBe(0)
  expect(await page.evaluate(() => localStorage.getItem('celebrio:demo:usuario'))).toBeNull()
  expect(errors).toEqual([])
})
