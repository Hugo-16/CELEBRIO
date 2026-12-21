import type { InviteContent } from '../backend/types'
import { findTemplate, templateTitle, type InviteTemplate } from '../../content/templates'

/** como o convite abre: vídeo (laço de cetim), cortina de glicínias ou nada */
export type OpeningKind = 'video' | 'glicinias' | 'none'

export function openingKind(e: InviteContent['envelope']): OpeningKind {
  if (e.style === 'none') return 'none'
  return e.opening === 'glicinias' ? 'glicinias' : 'video'
}

/** abertura em vídeo do convite: a do próprio modelo ou, nos que não têm uma, o Laço de Cetim */
export function videoOpeningOf(template: InviteTemplate | undefined) {
  const owner = template?.art ? template : findTemplate('laco-cetim')!
  return { title: templateTitle(owner), opening: owner.art!.opening }
}

/** o que vai escrito no cartão da abertura; vazio = nada */
export function openingLabel(e: InviteContent['envelope'], names: string[]) {
  const list = names.map((n) => n.trim()).filter(Boolean)
  if (e.mark === 'names') return list.join(' & ')
  if (e.mark === 'initials') return list.map((n) => n[0].toUpperCase()).join(' & ')
  if (e.mark === 'custom') return e.text.trim()
  return ''
}
