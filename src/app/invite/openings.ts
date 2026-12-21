import type { InviteContent } from '../backend/types'
import type { InviteTemplate } from '../../content/templates'

/** como o convite abre: vídeo do modelo, envelope desenhado, cortina de glicínias ou nada */
export type OpeningKind = 'video' | 'envelope' | 'glicinias' | 'none'

export function openingKind(e: InviteContent['envelope'], template: InviteTemplate | undefined): OpeningKind {
  if (e.style === 'none') return 'none'
  if (e.opening === 'glicinias') return 'glicinias'
  return template?.art ? 'video' : 'envelope'
}

/** o que vai escrito no cartão da abertura; vazio = nada */
export function openingLabel(e: InviteContent['envelope'], names: string[]) {
  const list = names.map((n) => n.trim()).filter(Boolean)
  if (e.mark === 'names') return list.join(' & ')
  if (e.mark === 'initials') return list.map((n) => n[0].toUpperCase()).join(' & ')
  if (e.mark === 'custom') return e.text.trim()
  return ''
}
