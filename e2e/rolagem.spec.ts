import { expect, test, type Locator, type Page } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, payInvite } from './helpers'

/** Rolagem do convite dentro do celular: barra fina, sem tirar largura, e nada cortado */

/** o traço da barra (posição e altura na tela) e quanto o convite já rolou */
const state = (scroll: Locator) =>
  scroll.evaluate((el) => {
    const t = el.querySelector('.pbar__thumb')!.getBoundingClientRect()
    const s = el.getBoundingClientRect()
    return { top: el.scrollTop, room: el.scrollHeight - el.clientHeight, thumb: t.top - s.top, bottom: s.bottom - t.bottom, right: s.right - t.right, sameWidth: (el as HTMLElement).offsetWidth === el.clientWidth }
  })

/** o fim do convite (rodapé) chega à tela, e a barra desce junto sem sair dela */
async function reachesTheEnd(scroll: Locator) {
  const before = await state(scroll)
  expect(before.room).toBeGreaterThan(100)
  expect(before.sameWidth).toBe(true)
  await scroll.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
  await expect.poll(async () => (await state(scroll)).thumb).toBeGreaterThan(before.thumb + 50)
  const after = await state(scroll)
  expect(after.bottom).toBeGreaterThan(20)
  expect(after.right).toBeGreaterThanOrEqual(-1)
  await expect(scroll.locator('.iv-foot__brand')).toBeInViewport()
}

/** convite com muito texto na capa e em todas as seções */
const fillWithLongTexts = (page: Page) =>
  page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
    const c = db.invites[0].content
    const long = 'Com a bênção de Deus e de nossas famílias, queremos dividir este dia com vocês. '
    Object.assign(c.cover, { parents: long.repeat(2), phrase: long.repeat(2), celebrating: 'Bodas de ouro', quote: long.repeat(4) })
    Object.assign(c.story, { title: 'Nossa história', text: long.repeat(12) })
    c.faq = [1, 2, 3, 4].map((n) => ({ q: `Pergunta ${n}?`, a: long.repeat(3) }))
    localStorage.setItem('celebrio:demo', JSON.stringify(db))
  })

test.describe('computador', () => {
  test.use({ viewport: { width: 1360, height: 860 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 })

  test('site: roda do mouse e arrastar a barra rolam o convite, não a página', async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto('#inicio')
    const hero = page.locator('.hero__phoneframe')
    const scroll = hero.locator('.iv__scroll')
    // convite fechado: nenhum indicador de rolagem
    await expect(hero.locator('.vopen__tap')).toBeVisible()
    await expect(hero.locator('.pbar')).toHaveCount(0)
    await hero.getByRole('button', { name: 'Pular' }).click()
    await expect(hero.locator('.vopen')).toHaveCount(0)
    await expect(hero.locator('.pbar')).toBeAttached()
    await expect(scroll).toHaveClass(/is-open/)
    const pageTop = await page.evaluate(() => window.scrollY)

    await scroll.hover()
    await page.mouse.wheel(0, 400)
    await expect.poll(async () => (await state(scroll)).top).toBeGreaterThan(300)

    // sem roda nem toque: clicar abaixo do indicador e usar o teclado
    const top = async () => (await state(scroll)).top
    let last = await top()
    const track = (await scroll.locator('.pbar__track').boundingBox())!
    await page.mouse.click(track.x + track.width / 2, track.y + track.height - 4)
    await expect.poll(top).toBeGreaterThan(last + 300)
    await page.waitForTimeout(600)
    last = await top()
    await scroll.focus()
    await page.keyboard.press('PageDown')
    await expect.poll(top).toBeGreaterThan(last + 200)
    await page.waitForTimeout(600)

    // arrastar o traço até embaixo leva ao fim do convite
    const thumb = (await scroll.locator('.pbar__thumb').boundingBox())!
    await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2)
    await page.mouse.down()
    await page.mouse.move(thumb.x, thumb.y + 900, { steps: 6 })
    await page.mouse.up()
    const end = await state(scroll)
    expect(end.room - end.top).toBeLessThan(2)
    await expect(scroll.locator('.iv-foot__brand')).toBeInViewport()
    expect(await page.evaluate(() => window.scrollY)).toBe(pageTop)

    // rever a abertura fecha o convite: a barra some de novo
    await hero.getByRole('button', { name: 'Ver a abertura de novo' }).first().click()
    await expect(hero.locator('.vopen__tap')).toBeVisible()
    await expect(hero.locator('.pbar')).toHaveCount(0)

    // cartão do modelo: o mesmo convite, reduzido
    const card = page.locator('.gcard__phone').first()
    await card.scrollIntoViewIfNeeded()
    await card.getByRole('button', { name: 'Pular' }).click()
    await expect(card.locator('.vopen')).toHaveCount(0)
    await reachesTheEnd(card.locator('.iv__scroll'))
    expect(errors).toEqual([])
  })
})

test.describe('celular pequeno', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test('o dedo rola o convite, e a capa e a navegação cabem na tela', async ({ page }) => {
    await page.goto('#inicio')
    const hero = page.locator('.hero__phoneframe')
    await hero.getByRole('button', { name: 'Pular' }).click()
    await expect(hero.locator('.vopen')).toHaveCount(0)
    await hero.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))

    const cue = await hero.locator('.iv-cover').evaluate((el) => el.querySelector('.iv-cover__cue')!.getBoundingClientRect().top - el.querySelector('.iv-cover__content')!.getBoundingClientRect().bottom)
    expect(cue).toBeGreaterThan(0)
    expect(await hero.locator('.iv-nav').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)

    // dedo de verdade, no meio da tela e em cima da barra
    const scroll = hero.locator('.iv__scroll')
    const box = (await scroll.boundingBox())!
    const touch = await page.context().newCDPSession(page)
    const pageTop = await page.evaluate(() => window.scrollY)
    let last = 0
    for (const x of [box.x + box.width / 2, box.x + box.width - 4]) {
      const y = box.y + box.height * 0.6
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (let i = 1; i <= 10; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 20 * i }] })
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await expect.poll(async () => (await state(scroll)).top).toBeGreaterThan(last + 100)
      last = (await state(scroll)).top
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(pageTop)
  })
})

test('painel e convidado: textos longos aparecem inteiros em qualquer celular', async ({ page }) => {
  test.slow()
  const errors = collectErrors(page)
  const id = await createInviteThroughWizard(page, { email: 'rolagem@exemplo.com' })
  await payInvite(page, id)
  await fillWithLongTexts(page)

  for (const templateId of ['laco-cetim', 'lirio']) {
    await page.evaluate((tpl) => {
      const db = JSON.parse(localStorage.getItem('celebrio:demo')!)
      db.invites[0].templateId = tpl
      localStorage.setItem('celebrio:demo', JSON.stringify(db))
    }, templateId)
    // início do painel e editor (celular ao lado), depois a página do convidado
    for (const [url, box, size] of [
      [`#/painel/${id}`, '.dash__phone', { width: 1360, height: 860 }],
      [`#/painel/${id}/convite`, '.ed__preview', { width: 1360, height: 860 }],
      [`#/previa/${id}`, '.iv-page', { width: 360, height: 640 }],
    ] as const) {
      await page.setViewportSize(size)
      await page.goto(url)
      await page.reload()
      const phone = page.locator(box)
      const skip = phone.getByRole('button', { name: 'Pular' })
      if (box === '.iv-page') await skip.click()
      const scroll = phone.locator('.iv__scroll')
      await expect(phone.locator('.vopen')).toHaveCount(0)
      // a capa cresce com o texto, em vez de cortar
      const cover = await phone.locator('.iv-cover').evaluate((el) => {
        const c = el.querySelector('.iv-cover__content')!.getBoundingClientRect()
        const r = el.getBoundingClientRect()
        const cue = el.querySelector('.iv-cover__cue')!.getBoundingClientRect()
        return { above: c.top - r.top, below: r.bottom - c.bottom, cue: cue.top - c.bottom }
      })
      expect(cover.above).toBeGreaterThan(0)
      expect(cover.below).toBeGreaterThan(0)
      expect(cover.cue).toBeGreaterThan(0)
      // a roda funciona de verdade em cima do convite
      await scroll.hover()
      await page.mouse.wheel(0, 300)
      await expect.poll(async () => (await state(scroll)).top).toBeGreaterThan(200)
      await reachesTheEnd(scroll)
    }
  }
  expect(errors).toEqual([])
})
