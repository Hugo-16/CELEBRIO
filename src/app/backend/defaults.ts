import type { Lang } from '../../i18n/langs'
import type { ThemeName } from '../../content/templates'
import { SECTION_IDS, TEXT_ROLES, type Invite, type InviteContent } from './types'

const venue = () => ({ name: '', time: '', address: '', maps: '' })

/** Convite em branco. Textos vazios usam a frase padrão no idioma de quem lê. */
export function emptyContent(palette: ThemeName = 'creme'): InviteContent {
  return {
    names: ['', ''],
    date: '',
    city: '',
    kidsAllowed: false,
    format: 'single',
    envelope: { style: 'ribbon', color: 'wine', opening: '', ribbonColor: '', flowerColor: '', mark: 'names', text: '', light: 'off' },
    couple: 'mixed',
    finish: { paper: 'smooth', bands: 'light' },
    palette,
    colors: { paper: '', ink: '', accent: '', soft: '' },
    fonts: 'classic',
    typography: { names: { font: '', color: '' }, titles: { font: '', color: '' }, body: { font: '', color: '' } },
    decor: { cover: '', divider: '', corners: '', rings: '', footer: '' },
    logo: { mode: 'initials', image: '' },
    layout: { numbered: false, coverScale: 1 },
    venuesTitle: '',
    music: { track: '', custom: '', loop: true, icon: 'clef', bgColor: '', iconColor: '' },
    cover: { photo: '', frame: '', phrase: '', parents: '', celebrating: '', quote: '', show: 'names' },
    sections: { order: [...SECTION_IDS], hidden: [] },
    countdown: { title: '', phrase: '' },
    story: { photo: '', frame: 'classic', text: '', align: 'center' },
    venues: { ceremony: venue(), reception: { ...venue(), enabled: false }, notes: '' },
    stays: [],
    program: {
      items: [
        { time: '', kind: 'ceremony', title: '', description: '' },
        { time: '', kind: 'dinner', title: '', description: '' },
        { time: '', kind: 'party', title: '', description: '' },
      ],
      style: 'timeline',
      title: '',
      eyebrow: '',
    },
    dress: { title: '', note: '', colors: [], photo: '', frame: 'classic' },
    photoTone: 'natural',
    gifts: { title: '', text: '', pixKey: '', holder: '', links: [] },
    rsvp: {
      mode: 'celebrio',
      link: '',
      deadline: '',
      title: '',
      thanks: '',
      askMessage: true,
      messageLabel: '',
      diets: [],
      askDietNotes: false,
      askTransport: false,
      questions: { transport: 'off', travel: 'off', stay: 'off', booking: 'off' },
      custom: [],
      menu: [],
    },
    kidsAges: { preset: 'standard', custom: [] },
    faq: [],
    photos: { enabled: false, before: '', after: '' },
    footer: { message: '', contact: '', media: '' },
  }
}

/**
 * Preenche campos que faltam (convites salvos antes de um campo novo existir).
 * `hadRsvp`: convite publicado quando a confirmação ainda vinha no preço: continua com ela.
 */
export function normalizeContent(c: Partial<InviteContent> | undefined, hadRsvp = false): InviteContent {
  const base = emptyContent(c?.palette)
  if (!c) return base
  const merged = { ...base, ...c } as InviteContent
  for (const key of Object.keys(base) as (keyof InviteContent)[]) {
    const b = base[key]
    const v = c[key]
    if (b && typeof b === 'object' && !Array.isArray(b) && v && typeof v === 'object' && !Array.isArray(v)) {
      ;(merged as Record<string, unknown>)[key] = { ...b, ...v }
    }
  }
  // antes o padrão eram as iniciais: quem não tinha escolhido continua com elas
  if (c.envelope && !c.envelope.mark) merged.envelope = { ...merged.envelope, mark: 'initials' }
  const order = merged.sections.order.filter((s) => SECTION_IDS.includes(s))
  for (const s of SECTION_IDS) if (!order.includes(s)) order.push(s)
  merged.sections = { ...merged.sections, order }
  merged.typography = Object.fromEntries(TEXT_ROLES.map((r) => [r, { ...base.typography[r], ...c.typography?.[r] }])) as InviteContent['typography']
  merged.music = { ...merged.music, loop: merged.music.loop !== false }
  if (!c.rsvp?.mode) merged.rsvp = { ...merged.rsvp, mode: hadRsvp ? 'celebrio' : 'none' }
  // antes era um link só de lista de presentes
  const oldGift = (c.gifts as { link?: string } | undefined)?.link
  const { link: _old, ...gifts } = merged.gifts as InviteContent['gifts'] & { link?: string }
  merged.gifts = { ...gifts, links: Array.isArray(c.gifts?.links) ? c.gifts.links : oldGift ? [{ label: '', url: oldGift }] : [] }
  // convites antigos: "perguntar transporte" ligado vira pergunta opcional
  if (!c.rsvp?.questions && c.rsvp?.askTransport) merged.rsvp = { ...merged.rsvp, questions: { ...merged.rsvp.questions, transport: 'optional' } }
  merged.rsvp = { ...merged.rsvp, questions: { ...base.rsvp.questions, ...merged.rsvp.questions } }
  return merged
}

export function slugify(names: string[]) {
  const base = names
    .filter(Boolean)
    .join('-e-')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${base || 'convite'}-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => (b % 36).toString(36)).join('')}`
}

/** Token do convidado: 128 bits aleatórios em hexadecimal (32 caracteres) */
export const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export function newInvite(input: {
  ownerId: string
  category: string
  templateId: string
  baseLang: Lang
  languages: Lang[]
  content: InviteContent
}): Invite {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    slug: slugify(input.content.names),
    translations: {},
    translationSources: {},
    tables: [],
    openLink: false,
    showTables: false,
    paid: false,
    paidAt: null,
    rsvpPaid: false,
    photosPaid: false,
    createdAt: now,
    updatedAt: now,
    ...input,
  }
}

/**
 * Convite pago: nomes, data e modelo ficam como foram publicados.
 * O servidor faz o mesmo (migration 0008); aqui vale para o modo demonstração.
 */
export function keepPublishedEssentials(old: Invite, patch: Partial<Invite>): Partial<Invite> {
  if (!old.paid) return patch
  const next: Partial<Invite> = { ...patch, templateId: old.templateId, category: old.category }
  if (patch.content) next.content = { ...patch.content, names: old.content.names, date: old.content.date }
  return next
}
