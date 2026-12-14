import type { Lang } from '../../i18n/langs'
import type { ThemeName } from '../../content/templates'

/** Seções do convite, na ordem padrão */
export const SECTION_IDS = [
  'countdown',
  'story',
  'venues',
  'stays',
  'program',
  'dress',
  'gifts',
  'rsvp',
  'faq',
  'photos',
] as const
export type SectionId = (typeof SECTION_IDS)[number]

export type Venue = { name: string; time: string; address: string; maps: string }

export const MOMENT_KINDS = ['ceremony', 'welcome', 'dinner', 'cake', 'party', 'farewell', 'other'] as const
export type MomentKind = (typeof MOMENT_KINDS)[number]

export const DIETS = ['vegetarian', 'vegan', 'glutenFree', 'lactoseFree', 'nutFree', 'seafoodFree', 'other'] as const
export type Diet = (typeof DIETS)[number]

export type EnvelopeStyle = 'ribbon' | 'seal' | 'plain' | 'none'
export type EnvelopeColor = 'cream' | 'indigo' | 'wine'
export type FontPair = 'classic' | 'modern' | 'romantic'
export type EventFormat = 'single' | 'moments' | 'multi'

/** Tipos de texto que o casal personaliza (fonte e cor de cada um) */
export const TEXT_ROLES = ['names', 'titles', 'body'] as const
export type TextRole = (typeof TEXT_ROLES)[number]
/** font = id de src/content/fonts.ts; vazio = a do modelo. color = HEX; vazio = a do modelo */
export type TextStyle = { font: string; color: string }

/** Tudo o que o cliente escreve e escolhe para o convite */
export type InviteContent = {
  names: string[]
  date: string // AAAA-MM-DD
  city: string
  kidsAllowed: boolean
  format: EventFormat
  envelope: { style: EnvelopeStyle; color: EnvelopeColor; mark: 'initials' | 'names' | 'none' }
  palette: ThemeName
  fonts: FontPair
  typography: Record<TextRole, TextStyle>
  /** custom = endereço do áudio enviado; loop = recomeça ao terminar */
  music: { track: string; custom: string; loop: boolean }
  cover: { photo: string; phrase: string; parents: string; celebrating: string; quote: string; show: 'names' | 'initials' }
  sections: { order: SectionId[]; hidden: SectionId[] }
  countdown: { title: string; phrase: string }
  story: { photo: string; text: string }
  venues: { ceremony: Venue; reception: Venue & { enabled: boolean }; notes: string }
  stays: { name: string; description: string; link: string }[]
  program: { items: { time: string; kind: MomentKind; title: string; description: string }[] }
  dress: { title: string; note: string; colors: string[] }
  gifts: { title: string; text: string; pixKey: string; holder: string; link: string }
  rsvp: {
    deadline: string
    title: string
    thanks: string
    askMessage: boolean
    messageLabel: string
    diets: Diet[]
    askDietNotes: boolean
    askTransport: boolean
  }
  faq: { q: string; a: string }[]
  photos: { before: string; after: string }
  footer: { message: string; contact: string }
}

export type Translations = Partial<Record<Lang, Record<string, string>>>

export type Table = { id: string; name: string; seats: number }

export type Invite = {
  id: string
  ownerId: string
  slug: string
  category: string
  templateId: string
  baseLang: Lang
  languages: Lang[]
  content: InviteContent
  /** textos traduzidos por caminho (ex.: "program.items.0.title") */
  translations: Translations
  /** origem de cada tradução, para saber o que mudou e precisa traduzir de novo */
  translationSources: Record<string, string>
  tables: Table[]
  openLink: boolean
  showTables: boolean
  paid: boolean
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export type Member = { inviteId: string; email: string; name: string; role: 'owner' | 'partner'; createdAt: string }

export type Person = { name: string; kid: boolean }

export type PersonAnswer = { name: string; attending: boolean | null; kid: boolean; ageBand: string; diets: Diet[]; notes: string }

export type RsvpResponse = {
  at: string
  lang: Lang
  people: PersonAnswer[]
  message: string
  transport: boolean
  /** quando quem respondeu autorizou o uso de restrições alimentares/observações (LGPD art. 11, I) */
  healthConsentAt?: string
}

export type Guest = {
  id: string
  inviteId: string
  token: string
  label: string
  people: Person[]
  plusOne: boolean
  kids: boolean
  tableId: string | null
  /** quem chegou pelo link aberto */
  viaOpenLink: boolean
  response: RsvpResponse | null
  createdAt: string
}

export type Photo = { id: string; inviteId: string; url: string; by: string; at: string }

export type User = { id: string; email: string; name: string; avatar: string }

/** Convite como o convidado recebe (sem dados de outros convidados) */
export type PublicInvite = {
  invite: Pick<Invite, 'id' | 'slug' | 'category' | 'templateId' | 'baseLang' | 'languages' | 'content' | 'translations' | 'openLink' | 'paid' | 'showTables' | 'tables'>
  guest: Guest | null
}
