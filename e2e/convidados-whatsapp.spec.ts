import { expect, test } from '@playwright/test'
import { collectErrors, createInviteThroughWizard, payInvite } from './helpers'

type GuestRow = { label: string; people: { name: string }[]; phone: string | null; sentAt: string | null; plusOne: boolean }
const guestsOf = (page: import('@playwright/test').Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('celebrio:demo') ?? '{}').guests ?? []) as GuestRow[])

/** Planilha modelo, importação (.xlsx e lista colada) e envio guiado pelo WhatsApp */
test('convidados: importar planilha e enviar pelo WhatsApp um a um', async ({ page, context }) => {
  const errors = collectErrors(page)
  // o WhatsApp não abre de verdade no teste
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'ok', contentType: 'text/plain' }))
  const id = await createInviteThroughWizard(page, { email: 'lista@teste.com' })
  await payInvite(page, id)
  await page.goto(`#/painel/${id}/convidados`)

  // 1. a planilha modelo baixa como .xlsx e, reenviada sem mudanças, não cria nada (só exemplos)
  await page.getByRole('button', { name: 'Importar planilha' }).click()
  const dialog = page.getByRole('dialog', { name: 'Importar convidados' })
  const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: /Baixar planilha modelo/ }).click()])
  expect(download.suggestedFilename()).toBe('convidados-celebrio.xlsx')
  await dialog.locator('input[type=file]').setInputFiles((await download.path())!)
  await expect(dialog.getByText('Não encontramos nenhum convidado')).toBeVisible()

  // 2. planilha feita no Excel: cabeçalho próprio, número digitado como número, um número inválido
  await dialog.locator('input[type=file]').setInputFiles('e2e/fixtures/convidados.xlsx')
  await expect(dialog.getByText('Encontramos 3 convite(s) para adicionar')).toBeVisible()
  await expect(dialog.getByText('+55 (41) 98888-7777')).toBeVisible()
  await expect(dialog.getByText('+55 (41) 97777-6666')).toBeVisible()
  await expect(dialog.getByText('1 número(s) parecem incompletos')).toBeVisible()
  await dialog.getByRole('button', { name: 'Adicionar 3 convite(s)' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Família Mendes')).toBeVisible()

  // 3. lista colada: uma linha sem separador e uma repetida (fica de fora)
  await page.getByRole('button', { name: 'Importar planilha' }).click()
  await dialog.getByText('Prefere colar a lista?').click()
  await dialog.getByLabel('Lista de convidados').fill('Gabriel Souza 11 91111-2222\nEduarda Lima\t41977776666')
  await dialog.getByRole('button', { name: 'Ler a lista' }).click()
  await expect(dialog.getByText('já está na lista, não será adicionado')).toBeVisible()
  await dialog.getByRole('button', { name: 'Adicionar 1 convite(s)' }).click()
  await expect(dialog).toHaveCount(0)

  let guests = await guestsOf(page)
  expect(guests).toHaveLength(4)
  const mendes = guests.find((g) => g.label === 'Família Mendes')!
  expect(mendes.people.map((p) => p.name)).toEqual(['Carla Mendes', 'Diego Mendes'])
  expect(mendes.phone).toBe('5541988887777')
  expect(guests.find((g) => g.people[0].name === 'Eduarda Lima')).toMatchObject({ phone: '5541977776666', plusOne: true })
  expect(guests.find((g) => g.people[0].name === 'Fábio Rocha')!.phone).toBeNull()
  expect(guests.find((g) => g.people[0].name === 'Gabriel Souza')!.phone).toBe('5511911112222')

  // 4. envio guiado: 3 com WhatsApp, cada toque abre a conversa certa e marca como enviado
  await expect(page.getByText('3 convite(s) com WhatsApp ainda não enviados')).toBeVisible()
  await page.getByRole('button', { name: 'Enviar a todos' }).click()
  const send = page.getByRole('dialog', { name: 'Enviar pelo WhatsApp' })
  await expect(send.getByText('1 de 3')).toBeVisible()
  const go = send.getByRole('link', { name: 'Abrir conversa no WhatsApp' })
  const href = decodeURIComponent((await go.getAttribute('href'))!)
  expect(href).toContain('https://wa.me/5541988887777?text=Olá, Família Mendes! Ana & Bruno preparou um convite especial para você:')
  expect(href).toMatch(/#\/c\/[\w-]+\?g=\w+/)

  const popup = page.waitForEvent('popup')
  await go.click()
  await (await popup).close()
  await expect(send.getByText('2 de 3')).toBeVisible()
  await send.getByRole('button', { name: 'Pular' }).click()
  await expect(send.getByText('3 de 3')).toBeVisible()
  const popup2 = page.waitForEvent('popup')
  await go.click()
  await (await popup2).close()
  await expect(send.getByText('Pronto! 2 convite(s) enviados.')).toBeVisible()
  await expect(send.getByText('1 convite(s) não têm WhatsApp')).toBeVisible()
  await send.getByRole('button', { name: 'Fechar' }).click()

  guests = await guestsOf(page)
  expect(guests.filter((g) => g.sentAt)).toHaveLength(2)
  await expect(page.getByText('1 convite(s) com WhatsApp ainda não enviados')).toBeVisible()

  // 5. editar: o número aparece formatado e dá para desmarcar o envio
  await page
    .getByRole('row', { name: /Família Mendes/ })
    .getByRole('button', { name: 'Editar' })
    .click()
  await expect(page.getByLabel('WhatsApp', { exact: true })).toHaveValue('+55 (41) 98888-7777')
  await page.getByRole('button', { name: 'Desmarcar' }).click()
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByText('2 convite(s) com WhatsApp ainda não enviados')).toBeVisible()

  expect(errors).toEqual([])
})
