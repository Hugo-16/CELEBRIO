import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openEditorPanel, payInvite } from './helpers'

/** Escolha da abertura na criação e no painel: laço que muda de cor, glicínias e texto do cartão */

// WebGL em Chromium sem GPU (CI): SwiftShader
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }, deviceScaleFactor: 1, viewport: { width: 1280, height: 860 }, isMobile: false })

/** cor média de um pedaço da fita (lado esquerdo) no quadro pintado */
const ribbonColor = (page: Page, scope: string) =>
  page.locator(`${scope} canvas.vopen__tint`).evaluate((el) => {
    const c = document.createElement('canvas')
    c.width = 720
    c.height = 1280
    const g = c.getContext('2d')!
    g.drawImage(el as HTMLCanvasElement, 0, 0)
    const d = g.getImageData(85, 610, 50, 60).data
    const sum = [0, 0, 0]
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k]
    return sum.map((v) => v / (d.length / 4))
  })

const readEnvelope = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('celebrio:demo') ?? '{}').invites[0].content.envelope)

test('criação: escolhe a abertura, a cor do laço e o texto do cartão', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('#/criar?modelo=laco-cetim&evento=casamento')
  await page.getByLabel('Primeiro nome').fill('Ana')
  await page.getByLabel('Segundo nome', { exact: false }).fill('Bruno')
  await page.getByRole('navigation', { name: 'Etapas do convite' }).getByRole('button', { name: /Abertura/ }).click()

  // a prévia mostra o convite fechado, com os nomes no cartão
  const phone = page.locator('.crt__preview')
  await expect(phone.locator('.vopen__label')).toHaveText('Ana & Bruno')
  await expect(phone.locator('.vopen')).toHaveAttribute('data-tint', 'off')

  // laço azul, sem vídeo novo
  await page.getByRole('textbox', { name: 'Cor do laço' }).fill('#39418a')
  await expect(phone.locator('.vopen')).toHaveAttribute('data-tint', 'ready')
  await expect.poll(async () => {
    const [r, , b] = await ribbonColor(page, '.crt__preview')
    return b > r * 1.4
  }).toBe(true)

  // texto livre no cartão
  await page.locator('.chc__opt', { hasText: 'Outro texto' }).click()
  await page.getByLabel('Texto do cartão').fill('Nosso grande dia')
  await expect(phone.locator('.vopen__label')).toHaveText('Nosso grande dia')

  // glicínias: outra abertura, com a cor das flores
  await page.getByRole('radio', { name: /Cortina de glicínias/ }).click()
  await expect(phone.getByTestId('floral-curtain')).toHaveAttribute('data-loaded', 'true', { timeout: 30_000 })
  await expect(phone.locator('.ifc-monogram')).toHaveAttribute('aria-label', 'Nosso grande dia')
  await expect(page.getByRole('textbox', { name: 'Cor das flores' })).toBeVisible()

  // outra etapa: a prévia volta a mostrar o convite aberto
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(phone.getByTestId('floral-curtain')).toHaveCount(0)
  await expect(phone.locator('.iv__scroll')).toHaveClass(/is-open/)
  expect(errors).toEqual([])
})

test('painel: a abertura escolhida é a que o convidado vê', async ({ page }) => {
  test.slow()
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'abertura@exemplo.com' })
  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convite`)
  await openEditorPanel(page, 'Abertura')
  // a abertura é a primeira coisa do Visual, já aberta
  await expect(page.locator('.acc__head button').first()).toHaveText('Abertura')
  await page.getByRole('textbox', { name: 'Cor do laço' }).fill('#6e8b68')
  await expect(page.locator('.ed__preview .vopen')).toHaveAttribute('data-tint', 'ready')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  expect(await readEnvelope(page)).toMatchObject({ ribbonColor: '#6e8b68', opening: '', mark: 'names' })

  // convidado: laço verde antes do toque e durante o vídeo
  await page.goto(`#/previa/${id}`)
  const guest = page.locator('.iv')
  await expect(guest.locator('.vopen')).toHaveAttribute('data-tint', 'ready')
  const green = async () => {
    const [r, g] = await ribbonColor(page, '.iv')
    return g > r
  }
  expect(await green()).toBe(true)
  await guest.locator('.vopen__tap').click()
  await page.waitForTimeout(700)
  expect(await green()).toBe(true)
  await expect(guest.locator('.iv__scroll')).toHaveClass(/is-open/, { timeout: 40_000 })

  // troca para glicínias: abre e revela o convite
  await page.goto(`#/painel/${id}/convite`)
  await openEditorPanel(page, 'Abertura')
  await page.getByRole('radio', { name: /Cortina de glicínias/ }).click()
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  await page.goto(`#/previa/${id}`)
  await guest.getByRole('button', { name: 'Toque para abrir' }).click()
  await expect(guest.locator('.iv__scroll')).toHaveClass(/is-open/)
  await expect(guest.getByTestId('floral-curtain')).toHaveCount(0, { timeout: 40_000 })
  await expect(guest.locator('.iv-cover__names')).toBeVisible()
  expect(errors).toEqual([])
})

test('convite de modelo antigo: tem o Laço de Cetim no lugar do envelope', async ({ page }) => {
  test.slow()
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'antigo@exemplo.com' })
  await payInvite(page, id)
  // como era salvo antes: modelo sem abertura própria e envelope liso
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
    db.invites[0].templateId = 'lirio'
    db.invites[0].content.envelope = { style: 'plain', color: 'cream', mark: 'names', light: 'off' }
    localStorage.setItem('celebrio:demo', JSON.stringify(db))
  })
  await page.goto(`#/painel/${id}/convite`)
  await page.reload()
  await openEditorPanel(page, 'Abertura')
  await expect(page.locator('.opn__title')).toHaveText(['Laço de Cetim', 'Cortina de glicínias', 'Sem abertura'])
  await expect(page.getByRole('radio', { name: /Laço de Cetim/ })).toBeChecked()
  await expect(page.locator('.ed__preview .vopen__label')).toHaveText('Ana & Bruno')
  await page.getByRole('textbox', { name: 'Cor do laço' }).fill('#39418a')
  await expect(page.locator('.ed__preview .vopen')).toHaveAttribute('data-tint', 'ready')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()

  // convidado: o laço cai e aparece a capa do próprio modelo
  await page.goto(`#/previa/${id}`)
  const guest = page.locator('.iv')
  await guest.locator('.vopen__tap').click()
  await expect(guest.locator('.iv__scroll')).toHaveClass(/is-open/, { timeout: 40_000 })
  await expect(guest.locator('.vopen')).toHaveCount(0)
  await expect(guest.locator('.iv-cover__ornament')).toBeVisible()

  // pular também chega à capa
  await guest.getByRole('button', { name: 'Ver a abertura de novo' }).first().click()
  await guest.getByRole('button', { name: 'Pular' }).click()
  await expect(guest.locator('.vopen')).toHaveCount(0)
  await expect(guest.locator('.iv-cover__names')).toBeVisible()
  expect(errors).toEqual([])
})
