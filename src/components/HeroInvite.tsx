import { useMemo, useState } from 'react'
import { LANGS, useLang, type Lang } from '../i18n'
import { INVITE_TRANSLATION, siteConfig } from '../config/site'
import { emptyContent } from '../app/backend/defaults'
import { InviteView } from '../app/invite/InviteView'
import { findTemplate, sampleIn, type InviteTemplate } from '../content/templates'
import type { PublicInvite } from '../app/backend/types'

/** textos do exemplo em cada idioma (o resto são nomes próprios) */
const TEXTS: Record<string, Record<Lang, string>> = {
  'dress.title': { 'pt-BR': 'Traje social', 'pt-PT': 'Traje formal', es: 'Etiqueta formal', en: 'Formal attire', it: 'Abito formale', fr: 'Tenue de soirée' },
  'dress.note': {
    'pt-BR': 'Evite branco e tons de marfim.',
    'pt-PT': 'Evite o branco e os tons de marfim.',
    es: 'Evita el blanco y los tonos marfil.',
    en: 'Please avoid white and ivory tones.',
    it: 'Evita il bianco e i toni avorio.',
    fr: 'Évitez le blanc et les tons ivoire.',
  },
  'gifts.text': {
    'pt-BR': 'Sua presença é o nosso maior presente.',
    'pt-PT': 'A sua presença é o nosso maior presente.',
    es: 'Tu presencia es nuestro mejor regalo.',
    en: 'Your presence is our greatest gift.',
    it: 'La tua presenza è il regalo più bello.',
    fr: 'Votre présence est notre plus beau cadeau.',
  },
}

/** `music`: com a música de exemplo */
function sampleInvite(tpl: InviteTemplate, music: boolean): PublicInvite['invite'] {
  const c = emptyContent(tpl.theme)
  c.names = sampleIn(tpl, 'pt-BR').names
  c.date = tpl.sample.date
  c.city = 'Belo Horizonte'
  c.envelope.mark = 'names'
  // endereço completo: o convite só aceita mídia http(s), data: ou blob:
  if (music && siteConfig.heroMusic) c.music.custom = new URL(import.meta.env.BASE_URL + siteConfig.heroMusic, window.location.href).href
  c.venues.ceremony = { name: 'Igreja de Santa Clara', time: '16h', address: 'Rua das Flores, 120', maps: '' }
  c.venues.reception = { name: 'Casa Marfim', time: '18h', address: 'Alameda dos Ipês, 45', maps: '', enabled: true }
  c.program.items = [
    { time: '16h', kind: 'ceremony', title: '', description: '' },
    { time: '18h', kind: 'dinner', title: '', description: '' },
    { time: '20h', kind: 'party', title: '', description: '' },
  ]
  c.dress = { title: TEXTS['dress.title']['pt-BR'], note: TEXTS['dress.note']['pt-BR'], colors: ['#742428', '#E6DFD3', '#39418A'], photo: '', frame: 'classic' }
  c.gifts = { title: '', text: TEXTS['gifts.text']['pt-BR'], pixKey: 'beatriz.henrique@exemplo.com', holder: 'Beatriz S.', links: [] }
  c.rsvp.mode = 'celebrio'
  const translations = Object.fromEntries(LANGS.map(({ code }) => [code, Object.fromEntries(Object.entries(TEXTS).map(([path, v]) => [path, v[code]]))])) as PublicInvite['invite']['translations']
  return {
    id: `exemplo-${tpl.id}`,
    slug: 'exemplo',
    category: tpl.category,
    templateId: tpl.id,
    baseLang: 'pt-BR',
    languages: INVITE_TRANSLATION ? LANGS.map((l) => l.code) : ['pt-BR'],
    content: c,
    translations,
    openLink: false,
    paid: true,
    rsvpPaid: true,
    showTables: false,
    tables: [],
  }
}

type Props = {
  template?: InviteTemplate
  /** com `onMutedChange`, o convite tem a música de exemplo */
  muted?: boolean
  onMutedChange?: (m: boolean) => void
}

/** O convite inteiro, de verdade, com dados de exemplo: no celular da primeira tela e nos cartões de modelo */
export default function HeroInvite({ template, muted, onMutedChange }: Props) {
  const music = Boolean(onMutedChange)
  const { lang: siteLang } = useLang()
  // o idioma escolhido no celular vale até o site trocar de idioma
  const [picked, setPicked] = useState<{ site: Lang; lang: Lang } | null>(null)
  // sem tradução de convites, o exemplo aparece no idioma em que foi escrito
  const lang = !INVITE_TRANSLATION ? 'pt-BR' : picked?.site === siteLang ? picked.lang : siteLang
  const invite = useMemo(() => sampleInvite(template ?? findTemplate('laco-cetim')!, music), [template, music])
  return <InviteView invite={invite} guest={null} lang={lang} onLangChange={(l) => setPicked({ site: siteLang, lang: l })} mode="preview" muted={muted} onMutedChange={onMutedChange} />
}
