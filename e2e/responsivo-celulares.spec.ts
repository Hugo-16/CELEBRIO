import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'

/**
 * Teste multi-telas inspirado no mobile-agent-testers:
 * percorre as telas principais da Celebrio em 6 tamanhos reais (iPhones, Androids e Desktop)
 * verificando overflow horizontal, erros de JS, botões visíveis e zero sobreposição na capa.
 */
const DEVICES = [
  { name: 'iPhone SE (320px)', width: 320, height: 568 },
  { name: 'Android compacto (360px)', width: 360, height: 800 },
  { name: 'iPhone 14 (390px)', width: 390, height: 844 },
  { name: 'Android grande (412px)', width: 412, height: 915 },
  { name: 'iPhone Pro Max (430px)', width: 430, height: 932 },
  { name: 'Computador (1440px)', width: 1440, height: 900 },
] as const

const ROUTES = [
  { label: 'Início', hash: '#/' },
  { label: 'Modelos de casamento', hash: '#/convites/casamento' },
  { label: 'Laço de Cetim', hash: '#/convites/casamento/laco-cetim' },
  { label: 'Jardim ao Entardecer', hash: '#/convites/casamento/jardim-entardecer' },
  { label: 'Login', hash: '#/entrar' },
] as const

for (const device of DEVICES) {
  test(`responsivo em ${device.name}: sem vazamento horizontal e capa sem sobreposição`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: device.width, height: device.height })

    for (const r of ROUTES) {
      await page.goto(r.hash)
      await page.waitForLoadState('networkidle').catch(() => {})
      // nenhuma página pode vazar horizontalmente da tela
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `Overflow horizontal em ${device.name} na rota ${r.label}`).toBeLessThanOrEqual(2)
    }

    // confere a capa aberta do Jardim ao Entardecer neste tamanho de tela
    await page.goto('#/convites/casamento/jardim-entardecer')
    const skip = page.getByRole('button', { name: 'Pular' }).first()
    if (await skip.isVisible().catch(() => false)) await skip.click()
    await expect(page.locator('.iv-cover[data-scene]').first()).toBeVisible()

    // botão Dia/Noite visível e dentro do celular (sem sobrepor as iniciais do topo)
    const dn = page.locator('.iv-daynight').first()
    const mono = page.locator('.iv__mono').first()
    await expect(dn).toBeVisible()
    const [dnBox, monoBox] = await Promise.all([dn.boundingBox(), mono.boundingBox()])
    expect(dnBox).not.toBeNull()
    expect(monoBox).not.toBeNull()
    expect(dnBox!.y, `Botão Dia/Noite encostou no topo em ${device.name}`).toBeGreaterThan(monoBox!.y + monoBox!.height)

    // alternar para Noite funciona sem erros
    await page.getByRole('button', { name: 'Modo noite' }).first().click()
    await expect(page.locator('.iv-cover--night').first()).toBeVisible()

    expect(errors, `Erros de JS em ${device.name}`).toEqual([])
  })
}
