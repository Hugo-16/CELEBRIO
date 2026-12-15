import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard } from './helpers'

type Contact = {
  whatsapp: string | null
  marketingOptIn: boolean
  marketingConsentAt: string | null
  marketingConsentText: string | null
  marketingOptOutAt: string | null
}

const readContacts = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('celebrio:demo:contato') ?? '{}') as Record<string, Contact>)

const OPT_IN = 'Quero receber novidades e ofertas da Celebrio pelo WhatsApp'

/** WhatsApp opcional no pagamento + consentimento separado, desmarcado, para novidades */
test('pagamento: WhatsApp opcional e consentimento de novidades separado', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'zap@teste.com' })
  await page.goto(`#/painel/${id}/pagamento`)

  const phone = page.getByLabel('WhatsApp (opcional)')
  await expect(phone).toBeVisible()
  await expect(page.getByText('Só para avisos sobre o seu pedido.')).toBeVisible()
  // a caixinha só aparece depois do número, e vem desmarcada
  await expect(page.getByLabel(OPT_IN)).toHaveCount(0)

  // número que não dá para usar segura o pagamento e avisa
  await phone.fill('1234')
  const optIn = page.getByLabel(OPT_IN)
  await expect(optIn).not.toBeChecked()
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByText('Confira o número com DDD, ou deixe o campo vazio.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toHaveCount(0)

  // número com DDD + aceite: grava com o 55, a data e o texto exato
  await phone.fill('(11) 91234-5678')
  await optIn.check()
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
  const [saved] = Object.values(await readContacts(page))
  expect(saved.whatsapp).toBe('5511912345678')
  expect(saved.marketingOptIn).toBe(true)
  expect(saved.marketingConsentText).toBe(OPT_IN)
  expect(saved.marketingConsentAt).toBeTruthy()

  // Meus dados: mostra o número, permite sair, e a cópia dos dados leva o contato
  await page.goto('#/minha-conta')
  await expect(page.getByRole('heading', { name: 'WhatsApp e novidades' })).toBeVisible()
  await expect(page.getByLabel('WhatsApp (opcional)')).toHaveValue('+55 (11) 91234-5678')
  const box = page.getByLabel(OPT_IN)
  await expect(box).toBeChecked()
  await expect(page.getByText(/Você aceitou em/)).toBeVisible()
  await expect(page.getByText(/responda SAIR/)).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar cópia' }).click()
  const file = await (await download).path()
  const data = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, '')) as { contact: Contact }
  expect(data.contact.whatsapp).toBe('5511912345678')

  await box.uncheck()
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('Salvo.')).toBeVisible()
  const [left] = Object.values(await readContacts(page))
  expect(left.marketingOptIn).toBe(false)
  expect(left.marketingOptOutAt).toBeTruthy()
  // a prova do aceite anterior continua guardada
  expect(left.marketingConsentText).toBe(OPT_IN)

  // excluir a conta apaga o contato junto
  await page.locator('.account__input').fill('EXCLUIR')
  await page.getByRole('button', { name: 'Excluir minha conta' }).click()
  await expect(page.getByText('Sua conta e seus dados foram excluídos.')).toBeVisible()
  expect(Object.keys(await readContacts(page))).toEqual([])
  expect(errors).toEqual([])
})

test('pagamento sem WhatsApp continua igual', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'semzap@teste.com' })
  await page.goto(`#/painel/${id}/pagamento`)
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
  expect(await readContacts(page)).toEqual({})
  expect(errors).toEqual([])
})

test('política de privacidade explica o WhatsApp e como sair', async ({ page }) => {
  await page.goto('#/privacidade')
  const body = page.locator('.legal')
  await expect(body).toContainText('WhatsApp (Meta)')
  await expect(body).toContainText('respondendo SAIR')
  await page.goto('?lang=en#/privacidade')
  await expect(page.locator('.legal')).toContainText('replying STOP')
})
