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

  // modelos prontos em casamento (Laço de Cetim e Jardim ao Entardecer); os outros eventos ficam em branco
  const gallery = page.locator('#modelos')
  const tab = (name: string) => gallery.getByRole('button', { name, exact: true })
  await expect(tab('Destaques')).toHaveCount(0)
  await expect(tab('Casamento')).toHaveAttribute('aria-pressed', 'true')
  await expect(gallery.locator('.gcard')).toHaveCount(2)
  await tab('Batizado').click()
  await expect(gallery.locator('.gcard')).toHaveCount(0)
  await expect(gallery.locator('.gallery__soon')).toContainText('Em breve')
  await tab('Noivado').click()
  await expect(gallery.locator('.gallery__soon')).toContainText('Em breve')
  await tab('Casamento').click()

  // o cartão mostra o convite de verdade: abre com a animação, sem música, e rola até o fim
  const card = gallery.locator('.gcard').first()
  await expect(card.locator('audio')).toHaveCount(0)
  await card.getByRole('button', { name: 'Toque para abrir' }).click()
  await expect(card.locator('.iv__scroll')).toHaveClass(/is-open/, { timeout: 40_000 })
  await expect(card.locator('.iv-cover__names')).toContainText('Beatriz')
  await card.locator('.iv__scroll').evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
  await expect(card.locator('.iv-foot__names')).toBeInViewport()

  // "Ver prévia" abre maior, e "Escolher este modelo" pede login antes de iniciar a criação
  await card.getByRole('button', { name: /Ver prévia/ }).click()
  await page.getByRole('dialog').getByRole('link', { name: /Escolher este modelo/ }).click()
  await expect(page).toHaveURL(/#\/entrar\?voltar=.*laco-cetim/)
  await page.getByRole('textbox', { name: 'Seu e-mail' }).fill('inicio@exemplo.com')
  await page.getByLabel('Senha').fill('123456')
  await page.getByRole('button', { name: 'Entrar com e-mail' }).click()
  await expect(page).toHaveURL(/#\/criar\?modelo=laco-cetim/)
  await expect(page.locator('.wiz__step')).toContainText('Passo 1 de 4: Quem celebra')

  expect(errors).toEqual([])
})

test('só os modelos prontos de casamento podem ser escolhidos', async ({ page }) => {
  const errors = collectErrors(page)

  // escolha do evento: casamento com modelos, o resto "Em breve" e sem link
  await page.goto('#/convites')
  await expect(page.locator('a.ecard')).toHaveCount(1)
  await expect(page.locator('.ecard--soon')).toHaveCount(9)
  await page.goto('#/convites/formatura')
  await expect(page.locator('.flow__empty')).toContainText('Em breve')
  await expect(page.locator('.tcard')).toHaveCount(0)
  // endereço de um modelo que saiu do site
  await page.goto('#/convites/casamento/lirio')
  await expect(page.getByRole('heading', { name: 'Não encontramos esta página' })).toBeVisible()

  // casamento: do modelo ao login obrigatório e depois à criação
  await page.goto('#/convites/casamento')
  await expect(page.locator('.tcard')).toHaveCount(2)
  await page.locator('.tcard').first().getByRole('link', { name: /Escolher este modelo/ }).click()
  await page.getByRole('link', { name: /Continuar com este modelo/ }).click()
  await expect(page).toHaveURL(/#\/entrar\?voltar=.*laco-cetim/)
  await page.getByRole('textbox', { name: 'Seu e-mail' }).fill('casamento@exemplo.com')
  await page.getByLabel('Senha').fill('123456')
  await page.getByRole('button', { name: 'Entrar com e-mail' }).click()
  await expect(page).toHaveURL(/modelo=laco-cetim&evento=casamento/)
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('celebrio:rascunho') ?? '{}'))
  await expect.poll(async () => (await draft()).category).toBe('casamento')

  // rascunho antigo com modelo que saiu: passa para o Laço de Cetim sem perder os nomes
  await page.goto('#inicio')
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('celebrio:rascunho')!)
    d.category = 'batizado'
    d.templateId = 'pomba'
    d.content.names = ['Alice', '']
    localStorage.setItem('celebrio:rascunho', JSON.stringify(d))
  })
  await page.goto('#/criar')
  await expect(page.locator('.wiz__model')).toHaveCount(2)
  await expect(page.locator('.wiz__model').first()).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('.crt__main .chip:not(:disabled)')).toHaveText(['Casamento'])
  const d = await draft()
  expect([d.category, d.templateId, d.content.names[0]]).toEqual(['casamento', 'laco-cetim', 'Alice'])

  expect(errors).toEqual([])
})
