import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard } from './helpers'

/** WAV mudo curto (8 kHz, 8 bits, mono) */
function silentWav(seconds: number) {
  const n = 8000 * seconds
  const b = Buffer.alloc(44 + n, 0x80)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + n, 4)
  b.write('WAVE', 8)
  b.write('fmt ', 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(8000, 24)
  b.writeUInt32LE(8000, 28)
  b.writeUInt16LE(1, 32)
  b.writeUInt16LE(8, 34)
  b.write('data', 36)
  b.writeUInt32LE(n, 40)
  return b
}

test('criação com menu lateral: fontes, seletor de cor, música, e depois o perfil', async ({ page }) => {
  const errors = collectErrors(page)

  // visitante: o botão "Escolher meu convite" aparece
  await page.goto('#inicio')
  await expect(page.locator('.header a', { hasText: 'Escolher meu convite' }).first()).toBeAttached()

  await page.goto('#/criar?modelo=laco-cetim&evento=casamento')
  await expect(page).toHaveURL(/#\/entrar/)
  await page.getByRole('textbox', { name: 'Seu e-mail' }).fill('perfil@exemplo.com')
  await page.getByLabel('Senha').fill('123456')
  await page.getByRole('button', { name: 'Entrar com e-mail' }).click()
  await expect(page).toHaveURL(/#\/criar/)
  const steps = page.getByRole('navigation', { name: 'Etapas do convite' })

  // Toques finais: tudo opcional, em seções que abrem com um toque
  await steps.getByRole('button', { name: /Toques finais/ }).click()
  await expect(page.getByRole('heading', { name: 'Seu convite está pronto' })).toBeVisible()
  const openPanel = (title: string) => page.locator('.acc__head').getByRole('button', { name: title, exact: true }).click()

  // Fontes e cores: fonte com a própria letra e cor pelo espectro, HEX e cores prontas
  await openPanel('Fontes e cores')
  const names = page.getByRole('group', { name: 'Nomes' })
  await names.getByRole('radio', { name: 'Parisienne' }).click()
  await expect(names.getByRole('radio', { name: 'Parisienne' })).toHaveAttribute('aria-checked', 'true')
  await names.getByRole('button', { name: 'Escolher a cor' }).click()
  const hex = names.getByRole('textbox', { name: 'Cor (HEX)' })
  await names.getByRole('slider', { name: 'Espectro de cor' }).click({ position: { x: 200, y: 30 } })
  await expect(hex).toHaveValue(/^#[0-9a-f]{6}$/)
  await names.getByRole('button', { name: '#39418a' }).click()
  await expect(hex).toHaveValue('#39418a')
  await expect(names.getByRole('spinbutton', { name: 'Vermelho (R)' })).toHaveValue('57')
  await expect(page.locator('.crt__preview .iv-cover__names')).toHaveCSS('color', 'rgb(57, 65, 138)')
  await names.getByRole('button', { name: 'Pronto' }).click()

  // Música: escolhida na criação, guardada no navegador até o convite existir
  await openPanel('Música')
  await page.getByTestId('wiz-music-upload').setInputFiles({ name: 'valsa.wav', mimeType: 'audio/wav', buffer: silentWav(3) })
  await expect(page.getByText('valsa.wav')).toBeVisible()
  await expect(page.getByTestId('wiz-audio')).toBeAttached()

  // volta ao começo e segue o assistente normal
  await steps.getByRole('button', { name: /Quem celebra/ }).click()
  await createInviteThroughWizard(page, { email: 'perfil@exemplo.com' })

  const inv = await page.evaluate(() => JSON.parse(localStorage.getItem('celebrio:demo') ?? '{}').invites[0])
  expect(inv.content.typography.names).toEqual({ font: 'parisienne', color: '#39418a' })
  expect(inv.content.music.custom).toMatch(/^data:audio\/wav/)

  // quem já tem convite não vê mais "Escolher meu convite"; a foto leva ao perfil
  await page.goto('#inicio')
  await expect(page.locator('.header a', { hasText: 'Escolher meu convite' })).toHaveCount(0)
  await expect(page.locator('.header__user').first()).toHaveAttribute('href', '#/perfil')
  await page.getByRole('link', { name: 'Ver meus convites' }).first().click()
  await expect(page).toHaveURL(/#\/perfil$/)
  await expect(page.getByRole('heading', { name: 'Meus eventos e convites' })).toBeVisible()
  const card = page.locator('.prof__event').filter({ hasText: 'Ana & Bruno' })
  await expect(card).toBeVisible()
  await expect(card.getByText(/Faltam \d+ dias/)).toBeVisible()
  await card.getByRole('link', { name: 'Abrir painel' }).click()
  await expect(page).toHaveURL(/#\/painel\/[\w-]+$/)

  expect(errors).toEqual([])
})
