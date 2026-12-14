import { expect, type Page } from '@playwright/test'

/** Dados do modo demonstração guardados no localStorage */
export type DemoDB = {
  invites: { id: string; slug: string; paid: boolean; openLink: boolean; content: { city: string; names: string[] } }[]
  guests: { id: string; token: string; label: string; people: { name: string }[]; response?: { people: { name: string; attending: boolean | null }[] } }[]
}

export const readDb = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('celebrio:demo') ?? '{}') as DemoDB)

/** Junta erros de JavaScript da página para conferir no fim do teste */
export function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}

/**
 * Assistente (#/criar) com o modelo Laço de Cetim, do passo 1 ao login.
 * Termina no painel do convite recém-criado e devolve o id dele.
 */
export async function createInviteThroughWizard(page: Page, opts: { email?: string; names?: [string, string] } = {}) {
  const [a, b] = opts.names ?? ['Ana', 'Bruno']
  await page.goto('#/criar?modelo=laco-cetim&evento=casamento')

  // 1. Modelo
  await expect(page.getByText('Passo 1 de 4')).toBeVisible()
  await expect(page.getByRole('radio', { checked: true }).filter({ hasText: 'Laço de Cetim' })).toBeVisible()
  await page.getByRole('button', { name: 'Continuar' }).click()

  // 2. Pessoas: o botão só libera com os dois nomes e a data
  await expect(page.getByText('Passo 2 de 4')).toBeVisible()
  const next = page.getByRole('button', { name: 'Continuar' })
  await expect(next).toBeDisabled()
  await page.getByLabel('Primeiro nome').fill(a)
  await page.getByLabel('Segundo nome', { exact: false }).fill(b)
  await page.getByLabel('Data do evento').fill('2027-10-23')
  await expect(next).toBeEnabled()
  await next.click()

  // 3. Locais
  await expect(page.getByText('Passo 3 de 4')).toBeVisible()
  await page.getByLabel('Cidade ou região').fill('Curitiba')
  await page.getByLabel('Nome do local').first().fill('Capela Santa Maria')
  await page.getByRole('button', { name: 'Continuar' }).click()

  // 4. Detalhes, depois cria a conta
  await expect(page.getByText('Passo 4 de 4')).toBeVisible()
  await page.getByRole('button', { name: 'Criar conta grátis e salvar o convite' }).click()

  // Login por e-mail (no modo demonstração entra na hora)
  await expect(page).toHaveURL(/#\/entrar/)
  await page.getByRole('textbox', { name: 'Seu e-mail' }).fill(opts.email ?? 'ana@exemplo.com')
  await page.getByRole('button', { name: 'Receber link de acesso' }).click()

  await expect(page).toHaveURL(/#\/painel\/[\w-]+/)
  const id = /#\/painel\/([\w-]+)/.exec(page.url())![1]
  await expect(page.getByText(`${a} & ${b}`).first()).toBeVisible()
  return id
}

/** Pagamento simulado do modo demonstração */
export async function payInvite(page: Page, id: string) {
  await page.goto(`#/painel/${id}/pagamento`)
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
}

/** Toca no convite fechado e espera a abertura (vídeo + zoom) terminar */
export async function openInvitation(page: Page) {
  await page.getByRole('button', { name: 'Toque para abrir' }).click()
  await expect(page.locator('.vopen')).toHaveCount(0, { timeout: 30_000 })
}
