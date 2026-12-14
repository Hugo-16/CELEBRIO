import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openInvitation, payInvite } from './helpers'

type Content = {
  palette: string
  typography: Record<'names' | 'titles' | 'body', { font: string; color: string }>
  music: { custom: string; loop: boolean }
}
const readInvite = (page: Page) =>
  page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo') ?? '{}') as { invites: { templateId: string; slug: string; content: Content }[] }
    return db.invites[0]
  })

/** WAV mudo (8 kHz, 8 bits, mono) com `seconds` de duração */
function silentWav(seconds: number) {
  const rate = 8000
  const n = rate * seconds
  const b = Buffer.alloc(44 + n, 0x80)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + n, 4)
  b.write('WAVE', 8)
  b.write('fmt ', 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(rate, 24)
  b.writeUInt32LE(rate, 28)
  b.writeUInt16LE(1, 32)
  b.writeUInt16LE(8, 34)
  b.write('data', 36)
  b.writeUInt32LE(n, 40)
  return b
}

const openPanel = (page: Page, title: string) => page.locator('.acc__head').getByRole('button', { name: title, exact: true }).click()

test('fontes e cores por tipo de texto, e modelos de qualquer evento', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'estilo@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  // Fontes e cores: nomes em Great Vibes, cor digitada em HEX
  await openPanel(page, 'Fontes e cores')
  const names = page.getByRole('group', { name: 'Nomes' })
  await names.getByLabel('Fonte').selectOption({ label: 'Great Vibes' })
  const hex = names.getByRole('textbox', { name: 'Cor (HEX)' })
  await hex.fill('#12')
  await expect(names.getByText('Use o formato #RRGGBB')).toBeVisible()
  await hex.fill('#39418A')
  await expect(names.getByText('Use o formato #RRGGBB')).toHaveCount(0)

  // Títulos: cor pelo seletor nativo
  const titles = page.getByRole('group', { name: 'Títulos' })
  await titles.getByLabel('Fonte').selectOption({ label: 'Cinzel' })
  await titles.getByLabel('Escolher a cor').fill('#5a1e22')

  // A prévia ao vivo já mostra a fonte e a cor
  const coverNames = page.locator('.ed__preview .iv-cover__names')
  await expect(coverNames).toHaveCSS('color', 'rgb(57, 65, 138)')
  await expect.poll(() => coverNames.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Great Vibes')
  await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Great Vibes"'))).toBe(true)

  // Modelos: começa nos do evento, mas dá para usar um de outro evento (traz as cores dele)
  await openPanel(page, 'Modelo, cores e envelope')
  await page.getByRole('button', { name: 'Noivado', exact: true }).click()
  await page.locator('.wiz__model').filter({ hasText: 'Pedido' }).click()
  await page.getByRole('button', { name: 'Todos', exact: true }).click()
  await expect(page.locator('.wiz__model').filter({ hasText: 'Laço de Cetim' })).toBeVisible()

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const inv = await readInvite(page)
  expect(inv.templateId).toBe('pedido')
  expect(inv.content.palette).toBe('champanhe')
  expect(inv.content.typography.names).toEqual({ font: 'great-vibes', color: '#39418a' })
  expect(inv.content.typography.titles).toEqual({ font: 'cinzel', color: '#5a1e22' })
  expect(inv.content.typography.body).toEqual({ font: '', color: '' })

  expect(errors).toEqual([])
})

test('música: envio só de áudio, toca na abertura e o convidado pausa', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'musica@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  await openPanel(page, 'Música')
  const input = page.getByTestId('music-upload')

  // arquivo que não é áudio (mesmo com nome .mp3) é recusado
  await input.setInputFiles({ name: 'falso.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('isto não é uma música de verdade') })
  await expect(page.getByText('Esse arquivo não parece ser um áudio.')).toBeVisible()
  // acima do limite do modo demonstração (2 MB)
  await input.setInputFiles({ name: 'grande.wav', mimeType: 'audio/wav', buffer: silentWav(300) })
  await expect(page.getByText('O arquivo passa de 2 MB.')).toBeVisible()

  await input.setInputFiles({ name: 'valsa.wav', mimeType: 'audio/wav', buffer: silentWav(20) })
  await expect(page.locator('.ed-music audio')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Trocar música' })).toBeVisible()

  // repetir vem ligado; desligar reflete na prévia
  const loop = page.getByRole('switch', { name: /Repetir a música/ })
  await expect(loop).toBeChecked()
  const loopLabel = page.locator('.ed-music .tgl')
  await loopLabel.click()
  await expect(loop).not.toBeChecked()
  await expect(page.getByTestId('iv-audio')).toHaveJSProperty('loop', false)
  await loopLabel.click()
  await expect(loop).toBeChecked()
  await expect(page.getByTestId('iv-audio')).toHaveJSProperty('loop', true)

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const inv = await readInvite(page)
  expect(inv.content.music.custom).toMatch(/^data:audio\/wav;base64,/)
  expect(inv.content.music.loop).toBe(true)

  // Convidado: o toque que abre o convite já começa a música
  await payInvite(page, id)
  await page.goto(`#/c/${inv.slug}`)
  const audio = page.getByTestId('iv-audio')
  await expect(audio).toHaveJSProperty('paused', true)
  await openInvitation(page)
  await expect(audio).toHaveJSProperty('paused', false)

  // ícone de música: pausa e continua
  await page.getByRole('button', { name: 'Pausar música' }).click()
  await expect(audio).toHaveJSProperty('paused', true)
  const play = page.getByRole('button', { name: 'Tocar música' })
  await expect(play).toBeVisible()
  // tocar em outro lugar não força a música de volta
  await page.locator('.iv-cover').click()
  await expect(audio).toHaveJSProperty('paused', true)
  await play.click()
  await expect(audio).toHaveJSProperty('paused', false)

  expect(errors).toEqual([])
})
