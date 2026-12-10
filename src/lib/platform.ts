import { siteConfig } from '../config/site'
import type { InviteTemplate } from '../content/templates'

/**
 * Ponto único de integração com as etapas futuras da plataforma
 * (personalização automatizada, pagamento e confirmação de presença).
 * As páginas do fluxo só conversam com estas funções, então ligar um
 * serviço novo não exige mexer nos componentes.
 */

export type Selection = {
  templateId: string
  categoryId: string
  chosenAt: string
}

const STORAGE_KEY = 'celebrio:selecao'

/** Guarda o modelo escolhido para as próximas etapas (mesma aba do navegador) */
export function saveSelection(template: InviteTemplate) {
  const selection: Selection = {
    templateId: template.id,
    categoryId: template.category,
    chosenAt: new Date().toISOString(),
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selection))
  } catch {
    // navegação privada sem armazenamento: o fluxo segue pela URL
  }
  return selection
}

export function readSelection(): Selection | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Selection) : null
  } catch {
    return null
  }
}

function withParams(url: string, template: InviteTemplate) {
  const u = new URL(url, window.location.href)
  u.searchParams.set('modelo', template.id)
  u.searchParams.set('evento', template.category)
  return u.toString()
}

export type NextStep =
  | { kind: 'personalization'; url: string }
  | { kind: 'checkout'; url: string }
  | { kind: 'coming-soon' }

/** Para onde o botão "Continuar" da etapa de personalização deve levar */
export function nextStepFor(template: InviteTemplate): NextStep {
  const { personalization, checkout } = siteConfig.platform
  if (personalization.enabled && personalization.url)
    return { kind: 'personalization', url: withParams(personalization.url, template) }
  if (checkout.enabled && checkout.url) return { kind: 'checkout', url: withParams(checkout.url, template) }
  return { kind: 'coming-soon' }
}

/** Link de WhatsApp com mensagem pronta sobre o modelo (só se houver número configurado) */
export function whatsappLinkFor(template: InviteTemplate, categoryName: string) {
  const base = siteConfig.contact.whatsapp
  if (!base) return ''
  const text = `Olá, Celebrio! Gostei do modelo "${template.name}" para ${categoryName.toLowerCase()} e quero saber mais.`
  const u = new URL(base)
  u.searchParams.set('text', text)
  return u.toString()
}

/** E-mail com assunto pronto sobre o modelo (só se houver e-mail configurado) */
export function emailLinkFor(template: InviteTemplate, categoryName: string) {
  const email = siteConfig.contact.email
  if (!email) return ''
  const subject = `Convite ${template.name} (${categoryName})`
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`
}

/** Recursos que ainda não estão no ar, para exibir como "em breve" */
export const upcomingFeatures = [
  {
    key: 'personalization',
    title: 'Personalização',
    text: 'Nomes, data, local, horário e mensagem direto no convite.',
    live: () => siteConfig.platform.personalization.enabled,
  },
  {
    key: 'checkout',
    title: 'Contratação',
    text: 'Escolha do pacote e pagamento seguro, tudo online.',
    live: () => siteConfig.platform.checkout.enabled,
  },
  {
    key: 'rsvp',
    title: 'Confirmação de presença',
    text: 'Respostas dos convidados reunidas em um só lugar.',
    live: () => siteConfig.platform.rsvp.enabled,
  },
]
