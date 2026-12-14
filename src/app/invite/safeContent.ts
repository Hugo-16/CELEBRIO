import type { InviteContent } from '../backend/types'
import { safeLink, safeMedia } from '../../lib/safeUrl'

/** Cópia do conteúdo com links e mídias limpos antes de virarem href/src no convite. */
export function safeContent(c: InviteContent): InviteContent {
  const venue = <V extends { maps: string }>(v: V): V => ({ ...v, maps: safeLink(v.maps) })
  return {
    ...c,
    music: { ...c.music, custom: safeMedia(c.music.custom) },
    cover: { ...c.cover, photo: safeMedia(c.cover.photo) },
    story: { ...c.story, photo: safeMedia(c.story.photo) },
    venues: { ...c.venues, ceremony: venue(c.venues.ceremony), reception: venue(c.venues.reception) },
    stays: c.stays.map((s) => ({ ...s, link: safeLink(s.link) })),
    gifts: { ...c.gifts, link: safeLink(c.gifts.link) },
    dress: { ...c.dress, colors: c.dress.colors.filter((x) => /^#[0-9a-f]{3,8}$/i.test(x)) },
  }
}
