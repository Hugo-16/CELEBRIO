import { siteConfig } from '../config/site'
import { translate } from '../i18n'
import { templateTitle, type InviteTemplate } from '../content/templates'

/**
 * Ligação entre o fluxo "Escolha seu convite" e o assistente de criação
 * (#/criar): guarda o modelo escolhido e monta links de contato sobre ele.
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

/** Link de WhatsApp com mensagem pronta sobre o modelo (só se houver número configurado) */
export function whatsappLinkFor(template: InviteTemplate, eventPhrase: string) {
  const base = siteConfig.contact.whatsapp
  if (!base) return ''
  const text = translate('site.contact.whatsapp', { name: templateTitle(template), event: eventPhrase })
  const u = new URL(base)
  u.searchParams.set('text', text)
  return u.toString()
}

/** E-mail com assunto pronto sobre o modelo (só se houver e-mail configurado) */
export function emailLinkFor(template: InviteTemplate, categoryName: string) {
  const email = siteConfig.contact.email
  if (!email) return ''
  const subject = translate('site.contact.emailSubject', { name: templateTitle(template), event: categoryName })
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`
}

/**
 * Contato para o convite sob medida, com a mensagem pronta no idioma de quem
 * visita: WhatsApp quando houver número configurado, senão e-mail.
 */
export function customInviteContact(): { channel: 'whatsapp' | 'email'; href: string } | null {
  const { whatsapp, email } = siteConfig.contact
  const text = translate('site.custom.message')
  if (whatsapp) {
    const u = new URL(whatsapp)
    u.searchParams.set('text', text)
    return { channel: 'whatsapp', href: u.toString() }
  }
  if (!email) return null
  const subject = translate('site.custom.emailSubject')
  return { channel: 'email', href: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` }
}
