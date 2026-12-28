import { expect, type Page } from '@playwright/test'

/** Dados do modo demonstração guardados no localStorage */
export type DemoDB = {
  invites: { id: string; slug: string; paid: boolean; rsvpPaid: boolean; photosPaid?: boolean; openLink: boolean; content: { city: string; names: string[]; rsvp: { mode: string; link: string }; gifts: { links: { label: string; url: string }[] } } }[]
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

  // login obrigatório antes de começar a editar (se ainda não estiver logado)
  if (page.url().includes('#/entrar') || (await page.locator('.auth__card').isVisible().catch(() => false))) {
    await page.getByRole('textbox', { name: 'Seu e-mail' }).fill(opts.email ?? 'ana@exemplo.com')
    await page.getByLabel('Senha').fill('123456')
    await page.getByRole('button', { name: 'Entrar com e-mail' }).click()
    await expect(page).toHaveURL(/#\/criar/)
  }

  const stepIs = (n: number) => expect(page.locator('.wiz__step')).toContainText(`Passo ${n} de 4`)
  // a criação tem tela própria: sem o menu do site
  await expect(page.locator('.header')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Etapas do convite' })).toBeVisible()

  // chegou com o modelo escolhido: começa direto pelo essencial
  // 1. Quem celebra: o botão só libera com os dois nomes e a data
  await stepIs(1)
  const next = page.getByRole('button', { name: 'Continuar' })
  await expect(next).toBeDisabled()
  await page.getByLabel('Primeiro nome').fill(a)
  await page.getByLabel('Segundo nome', { exact: false }).fill(b)
  await page.getByLabel('Data do evento').fill('2027-10-23')
  await expect(next).toBeEnabled()
  await next.click()

  // 2. Locais
  await stepIs(2)
  await page.getByLabel('Cidade ou região').fill('Curitiba')
  await page.getByLabel('Nome do local').first().fill('Capela Santa Maria')
  await page.getByRole('button', { name: 'Continuar' }).click()

  // 3. Abertura (já vem com a do modelo)
  await stepIs(3)
  await expect(page.getByRole('radio', { name: /Laço de Cetim/ })).toBeChecked()
  await page.getByRole('button', { name: 'Continuar' }).click()

  // 4. Toques finais (opcionais), depois salva o convite (já logado)
  await stepIs(4)
  await page.getByRole('button', { name: /Salvar|Criar conta/ }).click()

  // depois de criar, vai direto para publicar
  await expect(page).toHaveURL(/#\/painel\/[\w-]+\/pagamento/)
  const id = /#\/painel\/([\w-]+)/.exec(page.url())![1]
  await expect(page.getByText(`${a} & ${b}`).first()).toBeVisible()
  return id
}

/** Pagamento simulado do modo demonstração (confirmação de presença já é nativa) */
export async function payInvite(page: Page, id: string, _opts: { rsvp?: boolean } = {}) {
  await page.goto(`#/painel/${id}/pagamento`)
  await page.getByRole('button', { name: /Publicar o convite/ }).click()
  await expect(page.getByRole('heading', { name: 'Convite publicado!' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Enviar no WhatsApp' })).toBeVisible()
}

/** Toca no convite fechado e espera a abertura (vídeo + zoom) terminar */
export async function openInvitation(page: Page) {
  await page.getByRole('button', { name: 'Toque para abrir' }).click()
  await expect(page.locator('.vopen')).toHaveCount(0, { timeout: 30_000 })
}

/**
 * Abre uma seção do editor do painel pelo título. As seções ficam em grupos
 * (Essencial, Visual, Informações, Confirmação): troca de grupo até achar.
 */
export async function openEditorPanel(page: Page, title: string) {
  const head = page.locator('.acc__head').getByRole('button', { name: title, exact: true })
  if (!(await head.isVisible())) {
    const groups = page.locator('.ed__groups').getByRole('tab')
    for (let i = 0; i < (await groups.count()); i++) {
      await groups.nth(i).click()
      if (await head.isVisible()) break
    }
  }
  // a primeira seção de cada grupo já vem aberta
  if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click()
}
