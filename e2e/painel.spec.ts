import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openEditorPanel, payInvite, readDb } from './helpers'

test('painel enxuto: 4 itens, abas, Publicar no topo e excluir só rascunho', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'painel@exemplo.com' })

  await page.goto(`#/painel/${id}`)
  const menu = page.getByRole('navigation', { name: 'Menu do painel' })
  await expect(menu.getByRole('link')).toHaveText(['Início', 'Convite', 'Convidados', 'Fotos'])
  await expect(page.locator('.dash__next')).toContainText('Publique o convite')

  // Respostas e Mesas são abas de Convidados
  await menu.getByRole('link', { name: 'Convidados' }).click()
  const tabs = page.locator('.pnl__tabs')
  await expect(tabs.getByRole('link')).toHaveText(['Lista', 'Respostas', 'Mesas'])
  await tabs.getByRole('link', { name: 'Respostas' }).click()
  await expect(page).toHaveURL(/\/confirmacoes$/)
  await expect(menu.getByRole('link', { name: 'Convidados' })).toHaveAttribute('aria-current', 'page')

  // rascunho: excluir pede a palavra de confirmação
  await page.goto(`#/painel/${id}`)
  await page.getByRole('button', { name: 'Excluir este convite' }).click()
  const confirm = page.getByRole('button', { name: 'Excluir para sempre' })
  await expect(confirm).toBeDisabled()
  await page.getByRole('button', { name: 'Cancelar' }).click()

  // pago: sem botão de excluir e sem Publicar no topo
  await payInvite(page, id)
  await page.goto(`#/painel/${id}`)
  await expect(page.locator('.pnl__publish')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Excluir este convite' })).toHaveCount(0)

  // pago: nomes, data e modelo ficam fixos; o resto continua editável
  await page.goto(`#/painel/${id}/convite`)
  await openEditorPanel(page, 'Informações principais')
  await expect(page.getByLabel('Primeiro nome')).toHaveAttribute('readonly', '')
  await expect(page.getByLabel('Data do evento')).toHaveAttribute('readonly', '')
  await expect(page.getByText('Nomes e data ficam fixos depois de publicar', { exact: false })).toBeVisible()
  await expect(page.getByLabel('Cidade ou região')).toBeEditable()
  await openEditorPanel(page, 'Modelo, cores e envelope')
  await expect(page.getByText('O modelo fica fixo depois de publicar', { exact: false })).toBeVisible()
  await expect(page.locator('.wiz__models')).toHaveCount(0)

  // um segundo convite, ainda rascunho, pode ser excluído
  await page.goto('#/criar?modelo=lirio&evento=casamento')
  await page.getByLabel('Primeiro nome').fill('Clara')
  await page.getByLabel('Segundo nome', { exact: false }).fill('Davi')
  await page.getByLabel('Data do evento').fill('2028-03-04')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Cidade ou região').fill('Recife')
  await page.getByLabel('Nome do local').first().fill('Casa Azul')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()
  await expect(page).toHaveURL(/#\/painel\/[\w-]+\/pagamento/)
  const id2 = /#\/painel\/([\w-]+)/.exec(page.url())![1]
  await page.goto(`#/painel/${id2}`)
  await page.getByRole('button', { name: 'Excluir este convite' }).click()
  await page.getByLabel('Para confirmar, digite EXCLUIR').fill('excluir')
  await page.getByRole('button', { name: 'Excluir para sempre' }).click()
  await expect(page).toHaveURL(/#modelos$/)
  const db = await readDb(page)
  expect(db.invites.map((i) => i.id)).toEqual([id])

  expect(errors).toEqual([])
})

test('editor: o celular rola até a parte que está sendo editada', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'previa@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  const scroll = page.locator('.ed__preview .iv__scroll')
  await expect(scroll).toBeVisible()
  const top = () => scroll.evaluate((el) => el.scrollTop)
  expect(await top()).toBe(0)

  // abrir "Locais" leva a prévia até os locais
  await openEditorPanel(page, 'Locais')
  await expect.poll(top).toBeGreaterThan(100)
  // os locais ficam no topo da tela do celular
  const gap = () => scroll.evaluate((el) => Math.abs(el.querySelector('[data-sec="venues"]')!.getBoundingClientRect().top - el.getBoundingClientRect().top))
  await expect.poll(gap).toBeLessThan(40)

  // voltar às informações principais leva de volta à capa
  await page.getByLabel('Cidade ou região').click()
  await expect.poll(top).toBeLessThan(20)
  expect(errors).toEqual([])
})
