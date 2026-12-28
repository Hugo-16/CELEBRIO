import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openEditorPanel, payInvite, readDb } from './helpers'

const save = async (page: Page) => {
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
}
const asGuest = async (page: Page) => {
  const db = await readDb(page)
  const token = db.guests[0]?.token
  await page.goto(`#/c/${db.invites[0].slug}${token ? `?g=${token}` : ''}`)
  await page.getByRole('button', { name: 'Pular' }).click()
  await expect(page.locator('.iv__scroll.is-open')).toBeVisible()
}

test('links de fora: listas de presentes e confirmação em outro site, sem custo extra', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'links@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  await openEditorPanel(page, 'Lista de presentes')
  await page.getByRole('button', { name: '+ Adicionar link' }).click()
  await page.getByLabel('Texto do botão').fill('Lista da Loja A')
  await page.getByLabel('Link', { exact: true }).fill('isso não é link')
  await expect(page.getByText('Este link não parece completo.')).toBeVisible()
  await page.getByLabel('Link', { exact: true }).fill('https://loja-a.example/lista')
  await expect(page.getByText('Este link não parece completo.')).toHaveCount(0)
  await page.getByRole('button', { name: '+ Adicionar link' }).click()
  await page.getByLabel('Link', { exact: true }).nth(1).fill('www.loja-b.example/ana')

  await openEditorPanel(page, 'Confirmação de presença')
  await page.getByRole('radio', { name: /Em outro site/ }).check({ force: true })
  await page.getByLabel('Link para confirmar presença').fill('https://forms.example/abc')
  await save(page)

  // o total continua R$ 57,90 e fotos dos convidados vem desmarcado
  await page.goto(`#/painel/${id}/pagamento`)
  await expect(page.getByRole('checkbox', { name: /Fotos dos convidados/ })).not.toBeChecked()
  await expect(page.locator('.pay__total')).toContainText('57,90')
  await payInvite(page, id)

  await asGuest(page)
  await expect(page.getByRole('link', { name: 'Lista da Loja A' })).toHaveAttribute('href', 'https://loja-a.example/lista')
  await expect(page.getByRole('link', { name: 'Ver a lista' })).toHaveAttribute('href', 'https://www.loja-b.example/ana')
  await expect(page.getByRole('link', { name: 'Confirmar presença' })).toHaveAttribute('href', 'https://forms.example/abc')
  await expect(page.locator('form.iv-form')).toHaveCount(0)

  await page.goto(`#/painel/${id}/confirmacoes`)
  await expect(page.getByRole('heading', { name: 'As respostas ficam no outro site' })).toBeVisible()
  expect(errors).toEqual([])
})

test('fotos dos convidados: R$ 25,30 a mais ao publicar (e confirmação já incluída)', async ({ page }) => {
  await createInviteThroughWizard(page, { email: 'mais@exemplo.com' })
  const add = page.getByRole('checkbox', { name: /Fotos dos convidados/ })
  await expect(page.getByRole('button', { name: /Publicar o convite · R\$\s57,90/ })).toBeVisible()
  await add.check()
  await expect(page.locator('.pay__total')).toContainText('83,20')
  await expect(page.getByRole('button', { name: /Publicar o convite · R\$\s83,20/ })).toBeVisible()
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
  const inv = (await readDb(page)).invites[0] as unknown as { paid: boolean; rsvpPaid: boolean; photosPaid: boolean; content: { rsvp: { mode: string } } }
  expect([inv.paid, inv.rsvpPaid, inv.photosPaid, inv.content.rsvp.mode]).toEqual([true, true, true, 'celebrio'])
  // nada mais a vender
  await expect(page.getByRole('button', { name: /Ativar por/ })).toHaveCount(0)
})

test('sem o adicional de fotos o convidado não vê o álbum; dá para ativar depois', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'depois@exemplo.com' })
  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByRole('button', { name: 'Adicionar convite' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome e sobrenome').fill('Carla Souza')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  await asGuest(page)
  // confirmação nativa já aparece sem pagar extra; álbum de fotos não aparece sem o adicional
  await expect(page.locator('form.iv-form')).toBeVisible()
  await expect(page.locator('[data-nav="fotos"]')).toHaveCount(0)

  // ativar depois na tela de pagamento libera o álbum de fotos
  await page.goto(`#/painel/${id}/pagamento`)
  await page.getByRole('button', { name: /Ativar por R\$\s25,30/ }).click()
  await expect.poll(async () => (await readDb(page)).invites[0].photosPaid).toBe(true)
  await expect(page.getByRole('button', { name: /Ativar por/ })).toHaveCount(0)
  await asGuest(page)
  await expect(page.locator('[data-nav="fotos"]')).toBeVisible()
  expect(errors).toEqual([])
})

test('convite antigo: já publicado continua com a confirmação e com o link de presentes', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'antigo@exemplo.com' })
  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByRole('button', { name: 'Adicionar convite' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome e sobrenome').fill('Carla Souza')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
    const i = db.invites[0]
    delete i.rsvpPaid
    delete i.content.rsvp.mode
    delete i.content.rsvp.link
    delete i.content.gifts.links
    i.content.gifts.link = 'https://loja.example/antiga'
    localStorage.setItem('celebrio:demo', JSON.stringify(db))
  })
  await asGuest(page)
  await expect(page.locator('form.iv-form')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver a lista' })).toHaveAttribute('href', 'https://loja.example/antiga')
})
