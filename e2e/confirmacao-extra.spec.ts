import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, payInvite, readDb } from './helpers'

const panel = (page: import('@playwright/test').Page, title: string) => page.locator('.acc__head').getByRole('button', { name: title, exact: true }).click()

test('confirmação: perguntas extras com níveis, menu, faixas de idade e painel', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'extras@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  // faixas de idade próprias (com validação)
  const ages = page.getByLabel('Faixas de idade das crianças')
  await ages.selectOption('custom')
  const custom = page.getByRole('textbox', { name: 'Faixas de idade' })
  await custom.fill('0-3, 10-4')
  await expect(page.getByText('Escreva faixas como 0-3')).toBeVisible()
  await custom.fill('0-3, 4-10')
  await expect(page.getByText('Escreva faixas como 0-3')).toHaveCount(0)

  await panel(page, 'Confirmação de presença')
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
  await page.getByText('Ativar o link aberto').click()
  const { slug } = (await readDb(page)).invites[0]

  await page.goto(`#/c/${slug}`)
  await page.getByRole('button', { name: 'Pular' }).click()
  const form = page.locator('form.iv-form')
  await form.getByRole('textbox', { name: 'Nome e sobrenome' }).first().fill('Gabriel Lima')
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).first().click()
  await form.getByRole('button', { name: '+ Adicionar criança' }).click()
  await form.getByRole('textbox', { name: 'Nome e sobrenome' }).nth(1).fill('Lia Lima')
  await form.getByRole('radio', { name: 'Sim, estarei lá' }).nth(1).click()
  // a idade da criança usa as faixas do casal
  const age = form.getByRole('combobox', { name: 'Idade' })
  await expect(age.locator('option')).toHaveText(['—', '0-3 anos', '4-10 anos'])
  await age.selectOption('4-10')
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
    people: { name: string; ageBand: string; menu?: Record<string, string> }[]
  }
  expect(r.transport).toBe(true)
  expect(r.answers.transport).toBe('yes')
  expect(Object.values(r.answers.custom)).toEqual(['Evidências'])
  expect(r.answers.booking).toBeUndefined()
  expect(r.people[1].ageBand).toBe('4-10')
  expect(Object.values(r.people[0].menu ?? {})).toEqual(['Peixe'])

  // painel: totais por faixa, pratos e quem falta escolher
  await page.goto(`#/painel/${id}/confirmacoes`)
  await expect(page.locator('.stat').filter({ hasText: '4-10 anos' })).toContainText('1')
  await expect(page.getByRole('heading', { name: 'Escolhas do menu' })).toBeVisible()
  await expect(page.getByText('Ainda falta escolher: Lia Lima.')).toBeVisible()
  await expect(page.getByText('Qual música não pode faltar?: Evidências')).toBeVisible()

  expect(errors).toEqual([])
})
