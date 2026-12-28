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
export const MUSIC_ICONS = ['clef', 'note', 'vinyl', 'waves', 'heart'] as const
export type MusicIcon = (typeof MUSIC_ICONS)[number]

export const DIETS = ['vegetarian', 'vegan', 'pescatarian', 'glutenFree', 'lactoseFree', 'eggFree', 'nutFree', 'seafoodFree', 'kosher', 'halal', 'other'] as const
export type Diet = (typeof DIETS)[number]

/** Pergunta extra na confirmação: desligada, opcional, insistente (pede de novo uma vez) ou obrigatória */
export const ASK_LEVELS = ['off', 'optional', 'insist', 'required'] as const
export type AskLevel = (typeof ASK_LEVELS)[number]
export const EXTRA_QUESTIONS = ['transport', 'travel', 'stay', 'booking'] as const
export type ExtraQuestion = (typeof EXTRA_QUESTIONS)[number]
export type CustomQuestion = { id: string; label: string; level: AskLevel }
export type MenuCourse = { id: string; name: string; options: string[] }

/** Faixas de idade das crianças: conjuntos prontos ou as do casal ("0-3", "4-10"...) */
export const AGE_PRESETS = { standard: ['0-2', '3-5', '6-11', '12-17'], catering: ['0-3', '4-10', '11-17'], hotel: ['0-2', '3-12', '13-17'], upTo14: ['0-4', '5-14'] } as const
export type AgePreset = keyof typeof AGE_PRESETS | 'custom'

/** Ornamentos do convite que o casal pode manter, esconder ou trocar por um desenho próprio */
export const DECOR_SLOTS = ['cover', 'divider', 'corners', 'rings', 'footer'] as const
export type DecorSlot = (typeof DECOR_SLOTS)[number]
/** '' = do modelo, 'hide' = escondido, senão o endereço da imagem enviada */
export type DecorValue = string

export const PROGRAM_STYLES = ['timeline', 'center', 'cards', 'list'] as const
export type ProgramStyle = (typeof PROGRAM_STYLES)[number]

export type CoupleKind = 'mixed' | 'mixedCurly' | 'mixedAfroStraight' | 'mixedStraightCurly' | 'brides' | 'grooms'
export const PAPER_FINISHES = ['smooth', 'linen', 'relief', 'watercolor'] as const
export type PaperFinish = (typeof PAPER_FINISHES)[number]
export const BAND_SURFACES = ['light', 'dark', 'card'] as const
export type BandSurface = (typeof BAND_SURFACES)[number]
export type OpeningLight = 'off' | 'warm' | 'cool'

/** Efeitos simples (só CSS) nas fotos que o casal envia */
export const PHOTO_TONES = ['natural', 'soft', 'sepia', 'bw'] as const
export type PhotoTone = (typeof PHOTO_TONES)[number]
/** '' = conforme o modelo (quadro nos modelos com arte, tela cheia nos outros) */
export const COVER_PHOTO_MODES = ['', 'framed', 'full'] as const
export type CoverPhotoMode = (typeof COVER_PHOTO_MODES)[number]
export const PHOTO_FRAMES = ['classic', 'torn', 'polaroid'] as const
export type PhotoFrame = (typeof PHOTO_FRAMES)[number]

export type EnvelopeStyle = 'ribbon' | 'seal' | 'plain' | 'none'
export type EnvelopeColor = 'cream' | 'indigo' | 'wine'
export type FontPair = 'classic' | 'modern' | 'romantic'
export type EventFormat = 'single' | 'moments' | 'multi'

/** Tipos de texto que o casal personaliza (fonte e cor de cada um) */
export const TEXT_ROLES = ['names', 'titles', 'body'] as const
export type TextRole = (typeof TEXT_ROLES)[number]
/** font = id de src/content/fonts.ts; vazio = a do modelo. color = HEX; vazio = a do modelo */
export type TextStyle = { font: string; color: string }

/** Link de fora do convite (ex.: lista de presentes numa loja) */
export type ExternalLink = { label: string; url: string }

/** none = o convite não pede confirmação; celebrio = formulário no convite (adicional pago); link = num site de fora */
export const RSVP_MODES = ['none', 'celebrio', 'link'] as const
export type RsvpMode = (typeof RSVP_MODES)[number]

/** tamanho do texto livre no cartão da abertura (cabe em uma linha) */
export const OPENING_TEXT_MAX = 30

/** Tudo o que o cliente escreve e escolhe para o convite */
export type InviteContent = {
  names: string[]
  date: string // AAAA-MM-DD
  city: string
  kidsAllowed: boolean
  format: EventFormat
  envelope: {
    /** 'none' = sem abertura, qualquer que seja `opening` */
    style: EnvelopeStyle
    color: EnvelopeColor
    /** abertura: '' = a do modelo */
    opening: '' | 'glicinias'
    /** cor do laço do vídeo e das flores (HEX; vazio = original) */
    ribbonColor: string
    flowerColor: string
    /** o que vai escrito no cartão; 'custom' usa `text` */
    mark: 'initials' | 'names' | 'custom' | 'none'
    text: string
    light: OpeningLight
  }
  /** casal das ilustrações */
  couple: CoupleKind
  /** acabamento do papel e superfície das faixas coloridas */
  finish: { paper: PaperFinish; bands: BandSurface }
  palette: ThemeName
  /** ajuste de cada cor por cima da paleta (HEX; vazio = da paleta) */
  colors: { paper: string; ink: string; accent: string; soft: string }
  fonts: FontPair
  typography: Record<TextRole, TextStyle>
  decor: Record<DecorSlot, DecorValue>
  /** marca na barra de cima e no rodapé */
  logo: { mode: 'initials' | 'custom' | 'none'; image: string }
  /** custom = endereço do áudio enviado; loop = recomeça ao terminar; icon/bgColor/iconColor = visual do botão */
  music: { track: string; custom: string; loop: boolean; icon?: MusicIcon; bgColor?: string; iconColor?: string }
  cover: { photo: string; frame: CoverPhotoMode; phrase: string; parents: string; celebrating: string; quote: string; show: 'names' | 'initials' }
  sections: { order: SectionId[]; hidden: SectionId[] }
  countdown: { title: string; phrase: string }
  story: { photo: string; frame: PhotoFrame; text: string; align: 'left' | 'center' }
  venues: { ceremony: Venue; reception: Venue & { enabled: boolean }; notes: string }
  /** deadline = até quando vale a tarifa especial (AAAA-MM-DD) */
  stays: { name: string; description: string; link: string; deadline?: string }[]
  program: {
    items: { time: string; kind: MomentKind; title: string; description: string }[]
    /** como o dia aparece: linha lateral, linha central, cartões com ícones ou lista simples */
    style: ProgramStyle
    title: string
    /** linha pequena acima do título */
    eyebrow: string
  }
  /** seções numeradas e tamanho do texto da capa (0,8 a 1,3) */
  layout: { numbered: boolean; coverScale: number }
  /** título da seção dos locais (vazio = padrão) */
  venuesTitle: string
  dress: { title: string; note: string; colors: string[]; photo: string; frame: PhotoFrame }
  /** tom aplicado a todas as fotos do casal */
  photoTone: PhotoTone
  gifts: { title: string; text: string; pixKey: string; holder: string; links: ExternalLink[] }
  rsvp: {
    mode: RsvpMode
    /** endereço de fora, quando mode = link */
    link: string
    deadline: string
    title: string
    thanks: string
    askMessage: boolean
    messageLabel: string
    diets: Diet[]
    askDietNotes: boolean
    /** antigo: virou questions.transport */
    askTransport: boolean
    questions: Record<ExtraQuestion, AskLevel>
    custom: CustomQuestion[]
    menu: MenuCourse[]
  }
  kidsAges: { preset: AgePreset; custom: string[] }
  faq: { q: string; a: string }[]
  photos: { enabled?: boolean; before: string; after: string }
  /** media = foto ou vídeo suave atrás do rodapé */
  footer: { message: string; contact: string; media: string }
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
  /** confirmação de presença já é nativa; mantido por compatibilidade */
  rsvpPaid: boolean
  /** adicional de fotos dos convidados pago (só o servidor marca) */
  photosPaid?: boolean
  createdAt: string
  updatedAt: string
}

export type Member = { inviteId: string; email: string; name: string; role: 'owner' | 'partner'; createdAt: string }

export type Person = { name: string; kid: boolean }

export type PersonAnswer = {
  name: string
  attending: boolean | null
  kid: boolean
  ageBand: string
  diets: Diet[]
  notes: string
  /** prato escolhido em cada etapa do menu (id da etapa → opção) */
  menu?: Record<string, string>
}

/** Respostas às perguntas extras (vazio = não respondeu) */
export type ExtraAnswers = { transport?: 'yes' | 'no'; arrival?: string; departure?: string; stay?: string; booking?: string; custom?: Record<string, string> }

export type RsvpResponse = {
  at: string
  lang: Lang
  people: PersonAnswer[]
  message: string
  transport: boolean
  answers?: ExtraAnswers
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
  /** WhatsApp do convidado: só dígitos, com código do país (ex.: 5511912345678) */
  phone: string | null
  /** quando os anfitriões abriram a conversa no WhatsApp para enviar o convite */
  sentAt: string | null
  /** quem chegou pelo link aberto */
  viaOpenLink: boolean
  response: RsvpResponse | null
  createdAt: string
}

export type Photo = { id: string; inviteId: string; url: string; by: string; at: string }

export type User = { id: string; email: string; name: string; avatar: string }

/** Convite como o convidado recebe (sem dados de outros convidados) */
export type PublicInvite = {
  invite: Pick<Invite, 'id' | 'slug' | 'category' | 'templateId' | 'baseLang' | 'languages' | 'content' | 'translations' | 'openLink' | 'paid' | 'rsvpPaid' | 'photosPaid' | 'showTables' | 'tables'>
  guest: Guest | null
}

/** WhatsApp da conta e consentimento (separado) para novidades e ofertas */
export type ContactPrefs = {
  /** só dígitos, com código do país (ex.: 5511912345678) */
  whatsapp: string | null
  marketingOptIn: boolean
  marketingConsentAt: string | null
  marketingConsentText: string | null
  marketingOptOutAt: string | null
}
