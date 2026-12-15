import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'

test('página inicial curta: do topo ao modelo escolhido em poucos toques', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('#inicio')

  // só as seções que ajudam a escolher
  await expect(page.locator('#eventos, #sobre')).toHaveCount(0)
  await expect(page.locator('#modelos')).toBeAttached()
  await expect(page.locator('#como-funciona')).toContainText('pagamento único')

  // o convite do topo tem música, que só baixa e toca depois do toque em "Toque para abrir"
  const heroAudio = page.locator('.hero audio')
  await expect(heroAudio).toHaveAttribute('src', /musica\/convite-exemplo\.mp3$/)
  await expect(heroAudio).toHaveAttribute('preload', 'none')
  // a clave de sol já aparece no convite fechado e deixa no mudo antes de abrir
  const clef = page.locator('.hero .iv-music')
  await expect(clef).toBeVisible()
  await clef.click()
  await expect(clef).toHaveAttribute('aria-label', 'Tocar música')
  await clef.click()
  await expect(clef).toHaveAttribute('aria-label', 'Deixar a música no mudo')
  // acima do celular: aviso de que o convite tem música e um botão de som, ligado à clave
  await expect(page.locator('.hero__sound')).toContainText('Este convite tem música')
  const sound = page.getByRole('button', { name: 'Ligar ou desligar a música do convite de exemplo' })
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await sound.click()
  await expect(sound).toHaveText(/Música desligada/)
  await expect(clef).toHaveAttribute('aria-label', 'Tocar música')
  await clef.click()
  await expect(sound).toHaveText(/Música ligada/)
  // convites novos toda semana, em destaque no topo
  await expect(page.locator('.hero__weekly')).toContainText('Novos convites toda semana')

  // o botão do topo leva aos convites, logo abaixo
  await page.locator('.hero a.btn--primary').click()
  await expect(page).toHaveURL(/#modelos$/)

  // abas por evento
  const gallery = page.locator('#modelos')
  await gallery.getByRole('button', { name: 'Batizado', exact: true }).click()
  await expect(gallery.getByRole('button', { name: 'Batizado', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await gallery.getByRole('button', { name: 'Destaques', exact: true }).click()

  // tocar num convite abre a prévia, e "Escolher este modelo" já começa a criação
  await gallery.locator('.gcard').filter({ hasText: 'Laço de Cetim' }).click()
  await page.getByRole('dialog').getByRole('link', { name: /Escolher este modelo/ }).click()
  await expect(page).toHaveURL(/#\/criar\?modelo=laco-cetim/)
  await expect(page.locator('.wiz__step')).toContainText('Passo 1 de 3: Quem celebra')

  expect(errors).toEqual([])
})
