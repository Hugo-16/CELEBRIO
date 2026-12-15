import type { useT } from '../../i18n'
import { absoluteUrl, paths } from '../../lib/router'
import type { Guest, Invite } from '../backend'

/** Como chamar o convite na mensagem: o nome do convite ou "Ana e João" */
export function guestName(g: Guest, lang: string) {
  if (g.label.trim()) return g.label.trim()
  const names = g.people.map((p) => p.name.trim()).filter(Boolean)
  try {
    return new Intl.ListFormat(lang, { type: 'conjunction' }).format(names)
  } catch {
    return names.join(', ')
  }
}

/** Link do WhatsApp com a mensagem pronta e o link pessoal do convidado */
export function whatsappHref(t: ReturnType<typeof useT>, invite: Invite, g: Guest, lang: string) {
  const link = absoluteUrl(paths.guest(invite.slug, g.token))
  const names = invite.content.names.filter(Boolean).join(' & ')
  const text = g.phone ? t('guests.whatsappTo', { guest: guestName(g, lang), names, link }) : t('guests.whatsapp', { names, link })
  return `https://wa.me/${g.phone ?? ''}?text=${encodeURIComponent(text)}`
}
