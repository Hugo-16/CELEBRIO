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

  // pago: nomes e data ficam fixos; o resto continua editável
  await page.goto(`#/painel/${id}/convite`)
  await openEditorPanel(page, 'Informações principais')
  await expect(page.getByLabel('Primeiro nome')).toHaveAttribute('readonly', '')
  await expect(page.getByLabel('Data do evento')).toHaveAttribute('readonly', '')
  await expect(page.getByText('Nomes e data ficam fixos depois de publicar', { exact: false })).toBeVisible()
  await expect(page.getByLabel('Cidade ou região')).toBeEditable()
  await openEditorPanel(page, 'Cores e papel')
  await expect(page.locator('.wiz__models')).toHaveCount(0)

  // um segundo convite, ainda rascunho, pode ser excluído
  await page.goto('#/criar?modelo=laco-cetim&evento=casamento')
  await page.getByLabel('Primeiro nome').fill('Clara')
  await page.getByLabel('Segundo nome', { exact: false }).fill('Davi')
  await page.getByLabel('Data do evento').fill('2028-03-04')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Cidade ou região').fill('Recife')
  await page.getByLabel('Nome do local').first().fill('Casa Azul')
  await page.getByRole('button', { name: 'Continuar' }).click()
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

test('editor: convite de modelo antigo ocupa a tela toda do celular, sem barra, e rola com o mouse', async ({ page }) => {
  const id = await createInviteThroughWizard(page, { email: 'semabarra@exemplo.com' })
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
    db.invites[0].templateId = 'lirio'
    localStorage.setItem('celebrio:demo', JSON.stringify(db))
  })
  await page.goto(`#/painel/${id}/convite`)
  await page.reload()
  const scroll = page.locator('.ed__preview .iv__scroll')
  await expect(page.locator('.ed__preview .iv:not(.iv--art)')).toBeVisible()
  await expect(scroll).toHaveCSS('scrollbar-width', 'none')
  await scroll.hover()
  await page.mouse.wheel(0, 500)
  await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(200)
})

test('calendário e horário do site, prévia em todas as partes e menu do perfil', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'calendario@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  // calendário próprio: abre no mês da data escolhida e troca o dia com um toque
  await page.getByRole('button', { name: 'Abrir calendário' }).first().click()
  const cal = page.getByRole('dialog', { name: 'Abrir calendário' })
  await expect(cal.locator('.pk-title')).toHaveText(/outubro 2027/i)
  await cal.locator('[data-day="30"]').click()
  await expect(cal).toHaveCount(0)
  await expect(page.getByLabel('Data do evento')).toHaveValue('30/10/2027')
  // digitar no formato do Brasil também vale
  await page.getByLabel('Data do evento').fill('01/11/2027')
  await page.getByLabel('Cidade ou região').click()
  await expect(page.getByLabel('Data do evento')).toHaveValue('01/11/2027')

  // a contagem regressiva (antes sem para onde rolar) e uma parte vazia também levam o celular até elas
  const scroll = page.locator('.ed__preview .iv__scroll')
  const top = () => scroll.evaluate((el) => el.scrollTop)
  await openEditorPanel(page, 'Contagem regressiva')
  await expect.poll(top).toBeGreaterThan(100)
  await expect(page.locator('.ed__preview [data-sec="countdown"]')).toHaveCount(1)
  await openEditorPanel(page, 'Nossa história')
  await expect(page.locator('.ed__preview .iv-ghost[data-sec="story"]')).toContainText('ainda está vazia')

  // horário: lista de horas e minutos
  await openEditorPanel(page, 'Locais')
  await page.locator('section.acc.is-open').filter({ hasText: 'Locais' }).getByRole('button', { name: 'Escolher horário' }).first().click()
  const clock = page.getByRole('dialog', { name: 'Escolher horário' })
  await clock.getByRole('option', { name: '17' }).click()
  await clock.getByRole('option', { name: '30' }).click()
  await expect(clock).toHaveCount(0)
  await expect(page.locator('section.acc.is-open').filter({ hasText: 'Locais' }).locator('.pk__input').first()).toHaveValue('17:30')

  // a foto do perfil abre um menu pequeno
  await page.getByRole('button', { name: 'Menu da conta' }).click()
  const menu = page.locator('.acct__menu')
  await expect(menu).toContainText('calendario@exemplo.com')
  await expect(menu.getByRole('link', { name: 'Meu perfil' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  expect(errors).toEqual([])
})
