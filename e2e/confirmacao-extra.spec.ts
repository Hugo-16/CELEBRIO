import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, payInvite, readDb, openEditorPanel } from './helpers'

const panel = openEditorPanel

test('confirmação: perguntas extras com níveis, menu e painel', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'extras@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  await panel(page, 'Confirmação de presença')
  await page.getByRole('radio', { name: /No convite, pela Celebrio/ }).check({ force: true })
  await page.getByLabel('Precisa de transporte?').selectOption('required')
  await page.getByLabel('Número da reserva').selectOption('insist')
  await page.getByRole('button', { name: '+ Adicionar pergunta própria' }).click()
  await page.getByRole('textbox', { name: 'Pergunta', exact: true }).last().fill('Qual música não pode faltar?')
  await page.getByRole('button', { name: '+ Adicionar etapa do menu' }).click()
  await page.getByRole('textbox', { name: 'Etapa' }).fill('Prato principal')
  await page.getByRole('textbox', { name: 'Opções' }).fill('Peixe\nRisoto de cogumelos')

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()

  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convidados`)
  await page.getByRole('button', { name: 'Adicionar convite' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome e sobrenome').fill('Gabriel Lima')
  await dialog.getByRole('button', { name: '+ Adicionar pessoa' }).click()
  await dialog.getByPlaceholder('Nome e sobrenome').nth(1).fill('Lia Lima')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  const db = await readDb(page)
  const { slug } = db.invites[0]
  const { token } = db.guests[0]

  await page.goto(`#/c/${slug}?g=${token}`)
  await page.getByRole('button', { name: 'Pular' }).click()
  const form = page.locator('form.iv-form')
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).first().click()
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).nth(1).click()
  await form.getByRole('combobox', { name: 'Prato principal' }).first().selectOption('Peixe')

  // obrigatória: sem transporte respondido não envia
  const send = form.getByRole('button', { name: 'Enviar confirmação' })
  await expect(send).toBeDisabled()
  await form.getByRole('radiogroup', { name: 'Vai precisar de transporte?' }).getByRole('radio', { name: 'Sim' }).click()
  await form.getByRole('textbox', { name: 'Qual música não pode faltar?' }).fill('Evidências')

  // insistente: pede de novo uma vez, depois deixa enviar
  await send.click()
  await expect(form.getByText('Ainda faltam algumas respostas')).toBeVisible()
  await form.getByRole('button', { name: 'Enviar assim mesmo' }).click()
  await expect(page.getByText('Confirmados: Gabriel Lima, Lia Lima.')).toBeVisible()

  const r = (await readDb(page)).guests[0].response as unknown as {
    transport: boolean
    answers: { transport: string; custom: Record<string, string>; booking?: string }
    people: { name: string; menu?: Record<string, string> }[]
  }
  expect(r.transport).toBe(true)
  expect(r.answers.transport).toBe('yes')
  expect(Object.values(r.answers.custom)).toEqual(['Evidências'])
  expect(r.answers.booking).toBeUndefined()
  expect(Object.values(r.people[0].menu ?? {})).toEqual(['Peixe'])

  // painel: pratos e quem falta escolher
  await page.goto(`#/painel/${id}/confirmacoes`)
  await expect(page.getByRole('heading', { name: 'Escolhas do menu' })).toBeVisible()
  await expect(page.getByText('Ainda falta escolher: Lia Lima.')).toBeVisible()
  expect(errors).toEqual([])
})
