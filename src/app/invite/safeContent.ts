import { OPENING_TEXT_MAX, BAND_SURFACES, COVER_PHOTO_MODES, DECOR_SLOTS, PAPER_FINISHES, PHOTO_FRAMES, PHOTO_TONES, RSVP_MODES, TEXT_ROLES, type InviteContent } from '../backend/types'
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
  const hex = (v: string | undefined) => (v && isHexColor(v) ? v.trim() : '')
  const colors = { paper: hex(c.colors?.paper), ink: hex(c.colors?.ink), accent: hex(c.colors?.accent), soft: hex(c.colors?.soft) }
  const decor = Object.fromEntries(DECOR_SLOTS.map((k) => [k, c.decor?.[k] === 'hide' ? 'hide' : safeMedia(c.decor?.[k])])) as InviteContent['decor']
  const logoImage = safeMedia(c.logo?.image)
  const logo: InviteContent['logo'] = { mode: c.logo?.mode === 'none' ? 'none' : c.logo?.mode === 'custom' && logoImage ? 'custom' : 'initials', image: logoImage }
  const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d)
  return {
    ...c,
    envelope: {
      ...c.envelope,
      opening: pick(c.envelope?.opening, ['', 'glicinias'] as const, ''),
      ribbonColor: hex(c.envelope?.ribbonColor),
      flowerColor: hex(c.envelope?.flowerColor),
      text: String(c.envelope?.text ?? '').slice(0, OPENING_TEXT_MAX),
      light: pick(c.envelope?.light, ['off', 'warm', 'cool'] as const, 'off'),
    },
    couple: pick(c.couple, ['mixed', 'mixedCurly', 'mixedAfroStraight', 'mixedStraightCurly', 'brides', 'grooms'] as const, 'mixed'),
    finish: { paper: pick(c.finish?.paper, PAPER_FINISHES, 'smooth'), bands: pick(c.finish?.bands, BAND_SURFACES, 'light') },
    colors,
    decor,
    logo,
    typography,
    music: { ...c.music, custom: safeMedia(c.music.custom), loop: c.music?.loop !== false, bgColor: hex(c.music?.bgColor), iconColor: hex(c.music?.iconColor) },
    cover: { ...c.cover, photo: safeMedia(c.cover.photo), frame: pick(c.cover?.frame, COVER_PHOTO_MODES, '') },
    photoTone: pick(c.photoTone, PHOTO_TONES, 'natural'),
    story: { ...c.story, photo: safeMedia(c.story.photo), frame: pick(c.story?.frame, PHOTO_FRAMES, 'classic') },
    footer: { ...c.footer, media: safeMedia(c.footer.media) },
    layout: { numbered: c.layout?.numbered !== false, coverScale: Math.min(1.3, Math.max(0.8, Number(c.layout?.coverScale) || 1)) },
    venues: { ...c.venues, ceremony: venue(c.venues.ceremony), reception: venue(c.venues.reception) },
    stays: c.stays.map((s) => ({ ...s, link: safeLink(s.link), deadline: /^\d{4}-\d{2}-\d{2}$/.test(s.deadline ?? '') ? s.deadline : '' })),
    gifts: { ...c.gifts, links: c.gifts.links.map((l) => ({ label: String(l?.label ?? '').trim(), url: safeLink(l?.url) })).filter((l) => l.url) },
    rsvp: { ...c.rsvp, mode: pick(c.rsvp?.mode, RSVP_MODES, 'none'), link: safeLink(c.rsvp?.link) },
    dress: { ...c.dress, photo: safeMedia(c.dress.photo), frame: pick(c.dress?.frame, PHOTO_FRAMES, 'classic'), colors: c.dress.colors.filter((x) => /^#[0-9a-f]{3,8}$/i.test(x)) },
  }
}
