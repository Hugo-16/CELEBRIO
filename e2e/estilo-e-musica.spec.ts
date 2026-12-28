import { expect, test, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, openInvitation, payInvite, openEditorPanel } from './helpers'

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

const openPanel = openEditorPanel

test('fontes e cores por tipo de texto, sem troca de modelo', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'estilo@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)

  // Fontes e cores: nomes em Great Vibes, cor digitada em HEX
  await openPanel(page, 'Fontes e cores')
  const names = page.getByRole('group', { name: 'Nomes' })
  await names.getByRole('radio', { name: 'Great Vibes' }).click()
  const hex = names.getByRole('textbox', { name: 'Cor (HEX)' })
  await hex.fill('#12')
  await expect(names.getByText('Use o formato #RRGGBB')).toBeVisible()
  await hex.fill('#39418A')
  await expect(names.getByText('Use o formato #RRGGBB')).toHaveCount(0)

  // Títulos: cor pelo seletor completo, digitando em RGB
  const titles = page.getByRole('group', { name: 'Títulos' })
  await titles.getByRole('radio', { name: 'Cinzel' }).click()
  await titles.getByRole('button', { name: 'Escolher a cor' }).click()
  await titles.getByRole('spinbutton', { name: 'Vermelho (R)' }).fill('90')
  await titles.getByRole('spinbutton', { name: 'Verde (G)' }).fill('30')
  await titles.getByRole('spinbutton', { name: 'Azul (B)' }).fill('34')
  await expect(titles.getByRole('textbox', { name: 'Cor (HEX)' })).toHaveValue('#5a1e22')
  await titles.getByRole('button', { name: 'Pronto' }).click()

  // A prévia ao vivo já mostra a fonte e a cor
  const coverNames = page.locator('.ed__preview .iv-cover__names')
  await expect(coverNames).toHaveCSS('color', 'rgb(57, 65, 138)')
  await expect.poll(() => coverNames.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Great Vibes')
  await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Great Vibes"'))).toBe(true)

  // há dois modelos prontos de casamento: aparece o seletor de modelos e a paleta continua podendo mudar
  await openPanel(page, 'Cores e papel')
  await expect(page.locator('.wiz__model')).toHaveCount(2)
  await page.getByRole('radio', { name: 'Champanhe' }).click()

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const inv = await readInvite(page)
  expect(inv.templateId).toBe('laco-cetim')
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
  // acima do limite do modo demonstração (2 MB), num formato que não é cortado
  const m4a = Buffer.alloc(3 * 1024 * 1024)
  m4a.write('ftypM4A ', 4)
  await input.setInputFiles({ name: 'grande.m4a', mimeType: 'audio/mp4', buffer: m4a })
  await expect(page.getByText('O arquivo passa de 2 MB.')).toBeVisible()

  // música longa: fica só com os 2 primeiros minutos (5 min de WAV = 2,4 MB vira 0,96 MB)
  await input.setInputFiles({ name: 'longa.wav', mimeType: 'audio/wav', buffer: silentWav(300) })
  await expect.poll(() => page.locator('.ed-music audio').evaluate((a: HTMLAudioElement) => Math.round(a.duration || 0))).toBe(120)
  await page.locator('.ed-music').getByRole('button', { name: 'Remover' }).first().click()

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
  await page.getByRole('button', { name: 'Deixar a música no mudo' }).click()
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

test('paleta a partir de uma cor ou de uma foto, ajuste e volta ao original', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'paleta@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  await openPanel(page, 'Cores e papel')
  const iv = page.locator('.ed__preview .iv')
  const accent = () => iv.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--iv-accent'))

  // uma cor vira a paleta inteira
  await page.getByRole('textbox', { name: 'Criar paleta a partir de uma cor' }).fill('#39418a')
  await expect.poll(accent).toBe('#39418a')
  await expect.poll(() => iv.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--iv-paper'))).toMatch(/^#[e-f]/)

  // ajuste de uma cor só
  await page.getByRole('textbox', { name: 'Cor do texto' }).fill('#111111')
  await expect.poll(() => iv.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--iv-ink'))).toBe('#111111')

  // foto: um quadrado verde dá destaque esverdeado
  const png = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 40
    const x = c.getContext('2d')!
    x.fillStyle = '#ffffff'
    x.fillRect(0, 0, 40, 40)
    x.fillStyle = '#2e7d4f'
    x.fillRect(5, 5, 30, 30)
    return c.toDataURL('image/png').split(',')[1]
  })
  await page.getByTestId('palette-photo').setInputFiles({ name: 'flores.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
  await expect.poll(accent).toMatch(/^#[0-3][0-9a-f][4-9a-f][0-9a-f][0-6][0-9a-f]$/)

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const saved = await readInvite(page)
  expect(saved.content).toEqual(expect.objectContaining({ colors: expect.objectContaining({ accent: expect.stringMatching(/^#/) }) }))

  // voltar ao original limpa tudo
  await page.getByRole('button', { name: 'Voltar às cores originais' }).click()
  await expect.poll(accent).toBe('var(--wine)')
  expect(errors).toEqual([])
})

test('decorações por seção e logotipo próprio', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'decor@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  await openPanel(page, 'Decorações e logotipo')
  const preview = page.locator('.ed__preview .iv')
  const png = Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = c.height = 60
      const x = c.getContext('2d')!
      x.fillStyle = '#742428'
      x.beginPath()
      x.arc(30, 30, 24, 0, Math.PI * 2)
      x.fill()
      return c.toDataURL('image/png').split(',')[1]
    }),
    'base64',
  )

  // esconder os divisores dos títulos
  const dividers = page.getByRole('group', { name: 'Divisores dos títulos' })
  const before = await preview.locator('.iv-divider').count()
  expect(before).toBeGreaterThan(0)
  await dividers.getByRole('button', { name: 'Esconder' }).click()
  await expect(preview.locator('.iv-divider')).toHaveCount(0)

  // desenho próprio no rodapé
  await page.getByTestId('decor-footer').setInputFiles({ name: 'flor.png', mimeType: 'image/png', buffer: png })
  await expect(preview.locator('.iv-foot__ornament.iv-decor')).toHaveAttribute('src', /^data:image\/(webp|png)/)

  // logotipo próprio na barra e no rodapé; "Nenhum" tira da barra
  await page.getByTestId('logo-upload').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png })
  await expect(preview.locator('.iv__mono--logo img')).toBeVisible()
  await expect(preview.locator('.iv-foot__logo')).toHaveCount(1)
  await page.getByRole('group', { name: 'Logotipo (barra de cima e rodapé)' }).getByRole('button', { name: 'Nenhum' }).click()
  await expect(preview.locator('.iv__mono')).toHaveCount(0)

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const saved = (await readInvite(page)).content as unknown as { decor: Record<string, string>; logo: { mode: string; image: string } }
  expect(saved.decor.divider).toBe('hide')
  expect(saved.decor.footer).toMatch(/^data:image\//)
  expect(saved.logo.mode).toBe('none')
  expect(saved.logo.image).toMatch(/^data:image\//)
  expect(errors).toEqual([])
})

test('programa, seções numeradas, capa e locais', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'layout@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  const preview = page.locator('.ed__preview .iv')

  // programa: estilo, título e linha acima
  await openPanel(page, 'Programa')
  const progPanel = page.locator('section.acc.is-open').filter({ hasText: 'Programa' })
  await progPanel.locator('.pk__input').first().fill('16:00')
  await page.getByRole('radio', { name: 'Cartões com ícones' }).click()
  await page.locator('section.acc.is-open').filter({ hasText: 'Programa' }).getByRole('textbox', { name: 'Título da seção' }).fill('Nosso dia')
  await page.getByRole('textbox', { name: 'Linha pequena acima do título' }).fill('Sábado à tarde')
  const prog = preview.locator('[data-sec="program"]')
  await expect(prog.locator('.iv-timeline--cards')).toBeVisible()
  await expect(prog.locator('.iv-timeline__icon').first()).toBeVisible()
  await expect(prog.getByRole('heading', { name: 'Nosso dia' })).toBeVisible()
  await expect(prog.getByText('Sábado à tarde')).toBeVisible()

  // seções sem número por padrão (e podem ser numeradas ao ligar)
  await expect(preview.locator('.iv-heading__num')).toHaveCount(0)
  await openPanel(page, 'Ordenar e ocultar seções')
  await page.getByText('Numerar as seções').click()
  await expect(preview.locator('.iv-heading__num').first()).toBeVisible()

  // capa: tamanho do texto
  await openPanel(page, 'Capa')
  await page.getByLabel(/Tamanho do texto da capa/).fill('1.2')
  await expect.poll(() => preview.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--iv-cover-scale'))).toBe('1.2')

  // locais: título e dicas em lista
  await openPanel(page, 'Locais')
  await page.locator('section.acc.is-open').filter({ hasText: 'Locais' }).getByRole('textbox', { name: 'Título da seção' }).fill('Chegando lá')
  await page.getByRole('textbox', { name: 'Como chegar', exact: true }).fill('Estacionamento no local\nVan saindo do hotel às 15h')
  await expect(preview.getByRole('heading', { name: 'Chegando lá' })).toBeVisible()
  await expect(preview.locator('.iv-notes li')).toHaveCount(2)

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const saved = (await readInvite(page)).content as unknown as { program: { style: string; title: string }; layout: { numbered: boolean; coverScale: number }; venuesTitle: string }
  expect(saved.program).toEqual(expect.objectContaining({ style: 'cards', title: 'Nosso dia' }))
  expect(saved.layout).toEqual({ numbered: true, coverScale: 1.2 })
  expect(saved.venuesTitle).toBe('Chegando lá')
  expect(errors).toEqual([])
})

test('acabamento do papel, faixas, luz ao abrir e casal da ilustração', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'acabamento@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  await openPanel(page, 'Cores e papel')
  const iv = page.locator('.ed__preview .iv')
  await page.getByRole('radio', { name: 'Relevo' }).click()
  await page.getByRole('radio', { name: 'Escuras' }).click()
  await page.getByRole('radio', { name: 'Quente' }).click()
  await expect(iv).toHaveClass(/iv--paper-relief/)
  await expect(iv).toHaveClass(/iv--bands-dark/)
  await expect(iv).toHaveClass(/iv--glow-warm/)
  // casal: o Laço de Cetim agora oferece variações de diversidade (cabelo crespo/cacheado/liso e dois noivos)
  await expect(page.getByRole('radio', { name: /Noiva \(liso\) e noivo \(liso\)/ })).toBeChecked()
  await expect(page.getByRole('radio', { name: /Noivo \(crespo\) e noiva \(cacheado\)/ })).toBeEnabled()
  await expect(page.getByRole('radio', { name: /Dois noivos/ })).toBeEnabled()
  await expect(page.getByRole('radio', { name: /Duas noivas/ })).toBeDisabled()
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const saved = (await readInvite(page)).content as unknown as { finish: object; envelope: { light: string } }
  expect(saved.finish).toEqual({ paper: 'relief', bands: 'dark' })
  expect(saved.envelope.light).toBe('warm')
  expect(errors).toEqual([])
})

test('fotos do casal: capa em quadro ou tela cheia, tom e molduras', async ({ page }) => {
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'fotos-casal@exemplo.com' })
  await page.goto(`#/painel/${id}/convite`)
  const preview = page.locator('.ed__preview .iv')
  // PNG 8×10 de verdade, para o navegador conseguir reduzir a imagem
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAKCAIAAAAGpYjXAAAAFElEQVR4nGM8Ma2CARtgwio6jCQA0m0B6vdxbfIAAAAASUVORK5CYII=', 'base64')
  const file = (name: string) => ({ name, mimeType: 'image/png', buffer: png })
  const open = (title: string) => page.locator('section.acc.is-open').filter({ hasText: title })

  // capa: no Laço de Cetim a foto entra num quadro e a arte do modelo continua
  await openPanel(page, 'Capa')
  await page.getByTestId('cover-photo').setInputFiles(file('capa.png'))
  await expect(preview.locator('.iv-cover__portrait')).toBeVisible()
  await expect(preview.locator('.iv-cover__art')).toHaveCount(1)
  // tela cheia: a arte sai e os nomes ficam brancos sobre a foto
  await open('Capa').getByRole('radio', { name: /^Tela cheia/ }).click()
  await expect(preview.locator('.iv-cover__media')).toHaveCount(1)
  await expect(preview.locator('.iv-cover__portrait')).toHaveCount(0)
  await expect(preview.locator('.iv-cover__names')).toHaveCSS('color', 'rgb(255, 255, 255)')
  // tom das fotos
  await open('Capa').getByRole('radio', { name: 'Sépia' }).click()
  await expect(preview).toHaveClass(/iv--tone-sepia/)

  // história com borda de papel rasgado
  await openPanel(page, 'Nossa história')
  await page.getByTestId('story-photo').setInputFiles(file('historia.png'))
  await open('Nossa história').getByRole('radio', { name: 'Papel rasgado' }).click()
  await expect(preview.locator('.iv-story .iv-pic--torn')).toHaveCount(1)

  // traje: só a foto já mostra a seção
  await openPanel(page, 'Traje')
  await page.getByTestId('dress-photo').setInputFiles(file('traje.png'))
  await expect(preview.locator('[data-sec="dress"], .iv-sec').filter({ has: page.locator('.iv-dress__photo') })).toHaveCount(1)
  await open('Traje').getByRole('radio', { name: 'Polaroide' }).click()
  await expect(preview.locator('.iv-pic--polaroid')).toHaveCount(1)

  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Salvo' })).toBeVisible()
  const saved = (await readInvite(page)).content as unknown as { photoTone: string; cover: { frame: string }; story: { frame: string }; dress: { frame: string } }
  expect(saved.photoTone).toBe('sepia')
  expect(saved.cover.frame).toBe('full')
  expect(saved.story.frame).toBe('torn')
  expect(saved.dress.frame).toBe('polaroid')
  expect(errors).toEqual([])
})
