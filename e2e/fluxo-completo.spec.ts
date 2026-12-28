import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openInvitation, payInvite, readDb } from './helpers'

/**
 * Jornada inteira no celular, no modo demonstração:
 * modelo → assistente → login → painel (edição) → pagamento → convidados →
 * convite do convidado (abertura, ↻, menu lateral) → confirmação → painel.
 */
test('compra e convite do começo ao fim', async ({ page }) => {
  const errors = collectErrors(page)

  // Escolher o modelo no catálogo leva ao assistente com ele marcado
  await page.goto('#/convites/casamento/laco-cetim')
  await expect(page.getByText('Laço de Cetim').first()).toBeVisible()

  const id = await createInviteThroughWizard(page)
  await expect(page.getByText('Rascunho', { exact: false }).first()).toBeVisible()

  // Painel › Configurar convite: muda a cidade e salva
  await page.goto(`#/painel/${id}/convite`)
  const city = page.getByLabel('Cidade ou região')
  await expect(city).toHaveValue('Curitiba')
  await city.fill('Curitiba (PR)')
  const save = page.getByRole('button', { name: 'Salvar', exact: true })
  await save.click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  expect((await readDb(page)).invites[0].content.city).toBe('Curitiba (PR)')

  // Convidados: um convite pessoal com acompanhante
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByRole('button', { name: 'Adicionar convite' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome e sobrenome').fill('Carla Souza')
  await dialog.getByText('Pode levar acompanhante').click()
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Carla Souza')).toBeVisible()

  const before = await readDb(page)
  const { slug } = before.invites[0]
  const { token } = before.guests[0]

  // Antes de pagar, o link do convidado não mostra o convite
  await page.goto(`#/c/${slug}?g=${token}`)
  await expect(page.getByText('Este convite ainda não está disponível.')).toBeVisible()

  // Pagamento simulado publica o convite
  await payInvite(page, id, { rsvp: true })
  expect((await readDb(page)).invites[0].paid).toBe(true)

  // Convite do convidado: fechado com o laço, depois a abertura
  await page.goto(`#/c/${slug}?g=${token}`)
  await expect(page).toHaveTitle('Ana & Bruno')
  await openInvitation(page)
  await expect(page.locator('.iv__scroll.is-open')).toBeVisible()

  // ↻ no topo reabre a abertura
  await page.getByRole('button', { name: 'Ver a abertura de novo' }).first().click()
  await expect(page.locator('.vopen')).toHaveCount(1)
  await openInvitation(page)

  // Menu lateral: lista as seções e fecha
  await page.getByRole('button', { name: 'Abrir o menu do convite' }).click()
  const menu = page.locator('.iv-menu__panel')
  await expect(menu).toBeVisible()
  await expect(menu.getByText('Ana & Bruno')).toBeVisible()
  await expect(menu.getByText('Confirme sua presença')).toBeVisible()
  await expect(menu.getByText('23 de outubro de 2027')).toBeVisible()
  await menu.getByText('Confirme sua presença').click()
  await expect(menu).toBeHidden()

  // Confirmação: Carla vai, acompanhante em branco (é opcional)
  const form = page.locator('form.iv-form')
  const carla = form.getByRole('group', { name: 'Carla Souza' })
  await expect(carla).toBeVisible()
  await expect(form.getByPlaceholder('Nome do acompanhante')).toBeVisible()
  await carla.getByRole('radio', { name: 'Sim, estarei lá' }).click()
  await form.getByRole('textbox', { name: 'Deixe uma mensagem para os noivos' }).fill('Felicidades!')
  await form.getByRole('button', { name: 'Enviar confirmação' }).click()
  await expect(page.getByText('Confirmados: Carla Souza.')).toBeVisible()

  const after = await readDb(page)
  expect(after.guests[0].response?.people).toEqual([expect.objectContaining({ name: 'Carla Souza', attending: true })])

  // A resposta chega ao painel
  await page.goto(`#/painel/${id}/confirmacoes`)
  await expect(page.getByText('Carla Souza').first()).toBeVisible()
  await expect(page.getByText('Felicidades!').first()).toBeVisible()

  expect(errors).toEqual([])
})

test('acompanhante com nome precisa responder antes de enviar', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'acomp@exemplo.com' })
  await payInvite(page, id, { rsvp: true })
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByRole('button', { name: 'Adicionar convite' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome e sobrenome').fill('Diego Lima')
  await dialog.getByText('Pode levar acompanhante').click()
  await dialog.getByRole('button', { name: 'Salvar' }).click()

  const db = await readDb(page)
  await page.goto(`#/c/${db.invites[0].slug}?g=${db.guests[0].token}`)
  await page.getByRole('button', { name: 'Pular' }).click()
  await expect(page.locator('.vopen')).toHaveCount(0, { timeout: 15_000 })

  const form = page.locator('form.iv-form')
  const send = form.getByRole('button', { name: 'Enviar confirmação' })
  await expect(send).toBeDisabled()
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).first().click()
  await expect(send).toBeEnabled()

  // escreveu o nome do acompanhante: agora precisa dizer se ele vai
  await form.getByPlaceholder('Nome do acompanhante').fill('Elisa Lima')
  await expect(form.getByPlaceholder('Nome do acompanhante')).toBeVisible()
  await expect(send).toBeDisabled()
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).nth(1).click()
  await send.click()
  await expect(page.getByText('Confirmados: Diego Lima, Elisa Lima.')).toBeVisible()
})

test('link aberto: convidado escreve o próprio nome e confirma', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'aberto@exemplo.com' })
  await payInvite(page, id, { rsvp: true })
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByText('Ativar o link aberto').click()
  await expect(page.locator('.pg__copy code')).toContainText('#/c/')

  const { slug } = (await readDb(page)).invites[0]
  await page.goto(`#/c/${slug}`)
  await page.getByRole('button', { name: 'Pular' }).click()
  const form = page.locator('form.iv-form')
  await form.getByRole('textbox', { name: 'Nome e sobrenome' }).first().fill('Fernanda Reis')
  await form.getByRole('radio', { name: 'Não poderei ir' }).first().click()
  await form.getByRole('button', { name: 'Enviar confirmação' }).click()
  await expect(page.getByText('Sentiremos sua falta.')).toBeVisible()

  const g = (await readDb(page)).guests[0]
  expect(g.label).toBe('Fernanda Reis')
  expect(g.response?.people[0]).toEqual(expect.objectContaining({ name: 'Fernanda Reis', attending: false }))
})

test('painel pede login e volta para onde estava', async ({ page }) => {
  await page.goto('#/painel')
  await expect(page).toHaveURL(/#\/entrar\?voltar=/)
  await page.getByRole('textbox', { name: 'Seu e-mail' }).fill('sem-convite@exemplo.com')
  await page.getByLabel('Senha').fill('123456')
  await page.getByRole('button', { name: 'Entrar com e-mail' }).click()
  await expect(page).toHaveURL(/#\/painel/)
})

test('link de convite inexistente mostra aviso', async ({ page }) => {
  await page.goto('#/c/nao-existe?g=abc')
  await expect(page.getByText('Não encontramos este convite.')).toBeVisible()
})

test('todas as seções do painel e a prévia abrem sem erro', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'secoes@exemplo.com' })
  for (const sec of ['inicio', 'convite', 'parceiro', 'convidados', 'confirmacoes', 'mesas', 'fotos', 'pagamento']) {
    await page.goto(`#/painel/${id}/${sec}`)
    await expect(page.locator('h1').first(), sec).toBeVisible()
  }
  await page.goto(`#/previa/${id}`)
  await expect(page.getByRole('button', { name: 'Toque para abrir' })).toBeVisible()
  expect(errors).toEqual([])
})
