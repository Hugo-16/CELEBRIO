import { translate, type Text } from '../i18n'
import type { Motif } from './motifs'

/**
 * Categorias de evento. Para criar uma nova categoria, acrescente um item
 * aqui (o `id` vira o endereço: #/convites/<id>) e cadastre modelos com o
 * mesmo `category` em content/templates.ts.
 *
 * Os textos são do tipo `Text` (string em pt-BR ou mapa por idioma), lidos
 * com tx(). O nome usado pelo assistente de criação fica no dicionário do
 * app (src/i18n/app → events.<id>).
 */
export type EventCategory = {
  id: string
  name: Text
  /** frase curta exibida no cartão da categoria */
  tagline: Text
  /** ilustração em traço fino usada no cartão */
  motif: Motif
  /**
   * como o evento aparece em frases ("Convites de {event}", "Outros modelos
   * de {event}"). Em es/it/fr a preposição faz parte do valor ("de boda",
   * "di matrimonio", "d'anniversaire"), porque muda de evento para evento.
   */
  phrase: Text
  /** palavra em letra cursiva no título "Modelos para …" */
  title: Text
}

export const eventCategories: EventCategory[] = [
  {
    id: 'casamento',
    name: { 'pt-BR': 'Casamento', es: 'Boda', en: 'Wedding', it: 'Matrimonio', fr: 'Mariage' },
    tagline: {
      'pt-BR': 'O grande sim, do primeiro convite à festa.',
      es: 'El gran sí, de la primera invitación a la fiesta.',
      en: 'The big yes, from the first invitation to the party.',
      it: 'Il grande sì, dal primo invito alla festa.',
      fr: 'Le grand oui, du premier faire-part à la fête.',
    },
    motif: 'rings',
    phrase: { 'pt-BR': 'casamento', es: 'de boda', en: 'wedding', it: 'di matrimonio', fr: 'de mariage' },
    title: { 'pt-BR': 'casamento', es: 'boda', en: 'weddings', it: 'il matrimonio', fr: 'le mariage' },
  },
  {
    id: 'noivado',
    name: { 'pt-BR': 'Noivado', es: 'Compromiso', en: 'Engagement', it: 'Fidanzamento', fr: 'Fiançailles' },
    tagline: {
      'pt-BR': 'Para anunciar o pedido e reunir quem torceu por vocês.',
      es: 'Para anunciar la propuesta y reunir a quienes los apoyaron.',
      en: 'To announce the proposal and gather everyone who cheered you on.',
      it: 'Per annunciare la proposta e riunire chi ha fatto il tifo per voi.',
      fr: 'Pour annoncer la demande et réunir ceux qui vous ont soutenus.',
    },
    motif: 'diamond',
    phrase: { 'pt-BR': 'noivado', es: 'de compromiso', en: 'engagement', it: 'di fidanzamento', fr: 'de fiançailles' },
    title: { 'pt-BR': 'noivado', es: 'compromiso', en: 'engagements', it: 'il fidanzamento', fr: 'les fiançailles' },
  },
  {
    id: 'aniversario',
    name: { 'pt-BR': 'Aniversário', es: 'Cumpleaños', en: 'Birthday', it: 'Compleanno', fr: 'Anniversaire' },
    tagline: {
      'pt-BR': 'Mais um ano de histórias para comemorar.',
      'pt-PT': 'Mais um ano de histórias para festejar.',
      es: 'Un año más de historias para celebrar.',
      en: 'Another year of stories to celebrate.',
      it: 'Un altro anno di storie da festeggiare.',
      fr: "Une année d'histoires de plus à célébrer.",
    },
    motif: 'balloons',
    phrase: { 'pt-BR': 'aniversário', es: 'de cumpleaños', en: 'birthday', it: 'di compleanno', fr: "d'anniversaire" },
    title: { 'pt-BR': 'aniversário', es: 'cumpleaños', en: 'birthdays', it: 'il compleanno', fr: "l'anniversaire" },
  },
  {
    id: 'festa-infantil',
    name: { 'pt-BR': 'Festa infantil', es: 'Fiesta infantil', en: "Kids' party", it: 'Festa per bambini', fr: "Fête d'enfant" },
    tagline: {
      'pt-BR': 'Cor, brincadeira e o tema preferido dos pequenos.',
      es: 'Color, juegos y el tema favorito de los peques.',
      en: 'Color, play and the little ones’ favorite theme.',
      it: 'Colori, giochi e il tema preferito dei più piccoli.',
      fr: 'Des couleurs, des jeux et le thème préféré des petits.',
    },
    motif: 'party',
    phrase: { 'pt-BR': 'festa infantil', es: 'de fiesta infantil', en: "kids' party", it: 'per feste di bambini', fr: "de fête d'enfant" },
    title: { 'pt-BR': 'festa infantil', es: 'fiesta infantil', en: "kids' parties", it: 'le feste dei bambini', fr: "la fête d'enfant" },
  },
  {
    id: 'cha-de-bebe',
    name: { 'pt-BR': 'Chá de bebê', 'pt-PT': 'Chá de bebé', es: 'Baby shower', en: 'Baby shower', it: 'Baby shower', fr: 'Baby shower' },
    tagline: {
      'pt-BR': 'Carinho e expectativa para quem está chegando.',
      'pt-PT': 'Carinho e expectativa para quem está a chegar.',
      es: 'Cariño y emoción para quien está por llegar.',
      en: 'Love and anticipation for the little one on the way.',
      it: 'Affetto e attesa per chi sta per arrivare.',
      fr: 'Tendresse et impatience pour celui ou celle qui arrive.',
    },
    motif: 'mobile',
    phrase: { 'pt-BR': 'chá de bebê', 'pt-PT': 'chá de bebé', es: 'de baby shower', en: 'baby shower', it: 'per il baby shower', fr: 'de baby shower' },
    title: { 'pt-BR': 'chá de bebê', 'pt-PT': 'chá de bebé', es: 'baby shower', en: 'baby showers', it: 'il baby shower', fr: 'la baby shower' },
  },
  {
    id: 'cha-revelacao',
    name: { 'pt-BR': 'Chá revelação', 'pt-PT': 'Festa de revelação', es: 'Revelación de género', en: 'Gender reveal', it: 'Gender reveal', fr: 'Gender reveal' },
    tagline: {
      'pt-BR': 'Um segredo guardado até o momento certo.',
      'pt-PT': 'Um segredo guardado até ao momento certo.',
      es: 'Un secreto guardado hasta el momento justo.',
      en: 'A secret kept until just the right moment.',
      it: 'Un segreto custodito fino al momento giusto.',
      fr: "Un secret bien gardé jusqu'au bon moment.",
    },
    motif: 'reveal',
    phrase: { 'pt-BR': 'chá revelação', 'pt-PT': 'festa de revelação', es: 'de revelación de género', en: 'gender reveal', it: 'per il gender reveal', fr: 'de gender reveal' },
    title: { 'pt-BR': 'chá revelação', 'pt-PT': 'festa de revelação', es: 'revelación de género', en: 'gender reveals', it: 'il gender reveal', fr: 'la gender reveal' },
  },
  {
    id: 'cha-de-panela',
    name: { 'pt-BR': 'Chá de panela', 'pt-PT': 'Chá de cozinha', es: 'Despedida de soltera', en: 'Bridal shower', it: 'Festa della sposa', fr: 'Bridal shower' },
    tagline: {
      'pt-BR': 'Para montar a casa nova cercada de amigos.',
      'pt-PT': 'Para preparar a casa nova rodeada de amigos.',
      es: 'Para armar la casa nueva rodeada de amigos.',
      en: 'To set up the new home surrounded by friends.',
      it: 'Per arredare la casa nuova circondata dagli amici.',
      fr: "Pour préparer la nouvelle maison entourée d'amis.",
    },
    motif: 'teapot',
    phrase: { 'pt-BR': 'chá de panela', 'pt-PT': 'chá de cozinha', es: 'de despedida de soltera', en: 'bridal shower', it: 'per la festa della sposa', fr: 'de bridal shower' },
    title: { 'pt-BR': 'chá de panela', 'pt-PT': 'chá de cozinha', es: 'despedida de soltera', en: 'bridal showers', it: 'la festa della sposa', fr: 'la bridal shower' },
  },
  {
    id: 'formatura',
    name: { 'pt-BR': 'Formatura', 'pt-PT': 'Graduação', es: 'Graduación', en: 'Graduation', it: 'Laurea', fr: 'Remise de diplôme' },
    tagline: {
      'pt-BR': 'A conquista de anos de dedicação.',
      es: 'El logro de años de dedicación.',
      en: 'The reward for years of dedication.',
      it: 'Il traguardo di anni di impegno.',
      fr: "L'aboutissement d'années d'efforts.",
    },
    motif: 'cap',
    phrase: { 'pt-BR': 'formatura', 'pt-PT': 'graduação', es: 'de graduación', en: 'graduation', it: 'di laurea', fr: 'de remise de diplôme' },
    title: { 'pt-BR': 'formatura', 'pt-PT': 'graduação', es: 'graduación', en: 'graduations', it: 'la laurea', fr: 'la remise de diplôme' },
  },
  {
    id: 'batizado',
    name: { 'pt-BR': 'Batizado', es: 'Bautizo', en: 'Baptism', it: 'Battesimo', fr: 'Baptême' },
    tagline: {
      'pt-BR': 'Um momento de fé, bênção e família.',
      es: 'Un momento de fe, bendición y familia.',
      en: 'A moment of faith, blessing and family.',
      it: 'Un momento di fede, benedizione e famiglia.',
      fr: 'Un moment de foi, de bénédiction et de famille.',
    },
    motif: 'olive',
    phrase: { 'pt-BR': 'batizado', es: 'de bautizo', en: 'baptism', it: 'di battesimo', fr: 'de baptême' },
    title: { 'pt-BR': 'batizado', es: 'bautizo', en: 'baptisms', it: 'il battesimo', fr: 'le baptême' },
  },
  {
    id: 'eventos-especiais',
    name: { 'pt-BR': 'Eventos especiais', es: 'Eventos especiales', en: 'Special events', it: 'Eventi speciali', fr: 'Événements spéciaux' },
    tagline: {
      'pt-BR': 'Bodas, jantares, lançamentos e outras ocasiões.',
      es: 'Aniversarios de boda, cenas, lanzamientos y otras ocasiones.',
      en: 'Anniversaries, dinners, launches and other occasions.',
      it: 'Anniversari, cene, lanci e altre occasioni.',
      fr: 'Noces, dîners, lancements et autres occasions.',
    },
    motif: 'sparkle',
    phrase: { 'pt-BR': 'eventos especiais', es: 'de eventos especiales', en: 'special event', it: 'per eventi speciali', fr: "d'événements spéciaux" },
    title: { 'pt-BR': 'eventos especiais', es: 'evento especial', en: 'special events', it: 'eventi speciali', fr: 'les événements spéciaux' },
  },
]

export const findCategory = (id: string | undefined) => eventCategories.find((c) => c.id === id)

/** Estilos usados nos filtros da etapa "Escolha o modelo" (rótulos em site.styles.<id>) */
export const inviteStyles = [
  { id: 'classico' },
  { id: 'minimalista' },
  { id: 'romantico' },
  { id: 'moderno' },
  { id: 'floral' },
  { id: 'luxuoso' },
] as const

export type InviteStyle = (typeof inviteStyles)[number]['id']

export const styleLabel = (id: InviteStyle) => translate(`site.styles.${id}`)
