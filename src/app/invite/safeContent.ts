import { TEXT_ROLES, type InviteContent } from '../backend/types'
import { findFont, isHexColor } from '../../content/fonts'
import { safeLink, safeMedia } from '../../lib/safeUrl'

/** Cópia do conteúdo com links e mídias limpos antes de virarem href/src no convite. */
export function safeContent(c: InviteContent): InviteContent {
  const venue = <V extends { maps: string }>(v: V): V => ({ ...v, maps: safeLink(v.maps) })
  // fonte só do catálogo e cor só em HEX: os dois viram variáveis de CSS
  const typography = Object.fromEntries(
    TEXT_ROLES.map((r) => {
      const s = c.typography?.[r]
      return [r, { font: findFont(s?.font) ? s!.font : '', color: s?.color && isHexColor(s.color) ? s.color.trim() : '' }]
    }),
  ) as InviteContent['typography']
  return {
    ...c,
    typography,
    music: { ...c.music, custom: safeMedia(c.music.custom), loop: c.music?.loop !== false },
    cover: { ...c.cover, photo: safeMedia(c.cover.photo) },
    story: { ...c.story, photo: safeMedia(c.story.photo) },
    venues: { ...c.venues, ceremony: venue(c.venues.ceremony), reception: venue(c.venues.reception) },
    stays: c.stays.map((s) => ({ ...s, link: safeLink(s.link) })),
    gifts: { ...c.gifts, link: safeLink(c.gifts.link) },
    dress: { ...c.dress, colors: c.dress.colors.filter((x) => /^#[0-9a-f]{3,8}$/i.test(x)) },
  }
}
