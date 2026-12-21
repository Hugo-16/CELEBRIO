import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openEditorPanel, payInvite, readDb } from './helpers'

const save = async (page: Page) => {
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
}
const asGuest = async (page: Page) => {
  const db = await readDb(page)
  await page.goto(`#/c/${db.invites[0].slug}`)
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

  // o total não muda e o adicional vem desmarcado
  await page.goto(`#/painel/${id}/pagamento`)
  await expect(page.getByRole('checkbox', { name: /Adicionar confirmação/ })).not.toBeChecked()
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

test('confirmação de presença: R$ 17,90 a mais ao publicar', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'mais@exemplo.com' })
  const add = page.getByRole('checkbox', { name: /Adicionar confirmação de presença/ })
  await expect(page.getByRole('button', { name: /Publicar o convite · R\$\s57,90/ })).toBeVisible()
  await add.check()
  await expect(page.locator('.pay__total')).toContainText('75,80')
  await expect(page.getByRole('button', { name: /Publicar o convite · R\$\s75,80/ })).toBeVisible()
  await add.uncheck()
  await expect(page.locator('.pay__total')).toContainText('57,90')
  await payInvite(page, id, { rsvp: true })
  const inv = (await readDb(page)).invites[0]
  expect([inv.paid, inv.rsvpPaid, inv.content.rsvp.mode]).toEqual([true, true, 'celebrio'])
  // nada mais a vender
  await expect(page.getByRole('button', { name: /Ativar por/ })).toHaveCount(0)
})

test('sem o adicional o convidado não vê a confirmação; dá para ativar depois', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'depois@exemplo.com' })
  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByText('Ativar o link aberto').click()
  await asGuest(page)
  await expect(page.locator('form.iv-form')).toHaveCount(0)
  await expect(page.locator('.iv-nav').getByRole('button', { name: 'Confirmar' })).toHaveCount(0)

  // escolher no editor sem pagar avisa e não libera para o convidado
  await page.goto(`#/painel/${id}/convite`)
  await openEditorPanel(page, 'Confirmação de presença')
  await page.getByRole('radio', { name: /No convite, pela Celebrio/ }).check({ force: true })
  await expect(page.getByText('Os convidados ainda não veem o formulário')).toBeVisible()
  await save(page)
  await asGuest(page)
  await expect(page.locator('form.iv-form')).toHaveCount(0)

  // aba Respostas leva ao pagamento só do adicional
  await page.goto(`#/painel/${id}/confirmacoes`)
  await page.getByRole('link', { name: /Ativar por R\$\s17,90/ }).click()
  await page.getByRole('button', { name: /Ativar por R\$\s17,90/ }).click()
  await expect(page.getByRole('button', { name: /Ativar por/ })).toHaveCount(0)
  await expect.poll(async () => (await readDb(page)).invites[0].rsvpPaid).toBe(true)
  await expect(page.getByText('Pagamento confirmado.')).toBeVisible()
  await asGuest(page)
  await expect(page.locator('form.iv-form')).toBeVisible()
  expect(errors).toEqual([])
})

test('convite antigo: já publicado continua com a confirmação e com o link de presentes', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'antigo@exemplo.com' })
  await payInvite(page, id)
  // como era salvo antes desta mudança
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
    const i = db.invites[0]
    delete i.rsvpPaid
    delete i.content.rsvp.mode
    delete i.content.rsvp.link
    delete i.content.gifts.links
    i.content.gifts.link = 'https://loja.example/antiga'
    i.openLink = true
    localStorage.setItem('celebrio:demo', JSON.stringify(db))
  })
  await asGuest(page)
  await expect(page.locator('form.iv-form')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver a lista' })).toHaveAttribute('href', 'https://loja.example/antiga')
  await page.goto(`#/painel/${id}/pagamento`)
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Ativar por/ })).toHaveCount(0)
})
