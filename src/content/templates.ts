/**
 * Catálogo de modelos de convite, organizado por categoria de evento.
 *
 * Os textos de exemplo (descrição, chamada, convite, local...) são do tipo
 * `Text`: uma string em pt-BR ou um mapa por idioma, lido com tx(). Nomes
 * próprios (Helena, Rafael...) ficam iguais em todos os idiomas. Nomes,
 * datas e locais são dados de exemplo.
 *
 * Para cadastrar um novo modelo, acrescente um objeto à lista `templates`
 * com o `category` de uma categoria de content/events.ts e `ready: true`.
 * Ele aparece automaticamente na página inicial, na etapa "Escolha o modelo"
 * e na página de detalhes (#/convites/<categoria>/<id>). Cada evento tem
 * modelos exclusivos.
 *
 * Modelos sem `ready` ficam fora do site, mas continuam na lista para que os
 * convites já criados com eles sigam abrindo.
 */
import { getLang, tx, type Lang, type Text } from '../i18n'
import { styleLabel, type InviteStyle } from './events'
import type { Motif } from './motifs'
import lacoCapa from '../assets/convites/laco-cetim/capa.webp'
import lacoVideo from '../assets/convites/laco-cetim/abertura.mp4'
import lacoPoster from '../assets/convites/laco-cetim/abertura-inicio.jpg'
import lacoFinal from '../assets/convites/laco-cetim/abertura-fim.jpg'
import lacoDivisor from '../assets/convites/laco-cetim/pecas/divisor.webp'
import lacoArabesco from '../assets/convites/laco-cetim/pecas/arabesco.webp'
import lacoAliancas from '../assets/convites/laco-cetim/pecas/aliancas.webp'
import lacoCasal from '../assets/convites/laco-cetim/pecas/casal.webp'
import lacoCasalCrespoCacheada from '../assets/convites/laco-cetim/pecas/casal-crespo-cacheada.webp'
import lacoCasalCrespoLisa from '../assets/convites/laco-cetim/pecas/casal-crespo-lisa.webp'
import lacoCasalLisoCacheada from '../assets/convites/laco-cetim/pecas/casal-liso-cacheada.webp'
import lacoCasalNoivos from '../assets/convites/laco-cetim/pecas/casal-noivos.webp'
import lacoCasalNoivas from '../assets/convites/laco-cetim/pecas/casal-noivas.webp'
import lacoPapel from '../assets/convites/laco-cetim/pecas/papel.webp'
import lacoLinho from '../assets/convites/laco-cetim/pecas/linho.webp'
import lacoRasgado from '../assets/convites/laco-cetim/pecas/papel-rasgado.webp'
import lacoBuque from '../assets/convites/laco-cetim/pecas/buque.webp'
import jardimCapa from '../assets/convites/jardim-entardecer/capa.webp'
import jardimVideo from '../assets/convites/jardim-entardecer/abertura.mp4'
import jardimPoster from '../assets/convites/jardim-entardecer/abertura-inicio.jpg'
import jardimFinal from '../assets/convites/jardim-entardecer/abertura-fim.jpg'
import jardimFinalDia from '../assets/convites/jardim-entardecer/abertura-fim-dia.jpg'
import jardimPapel from '../assets/convites/jardim-entardecer/pecas/papel.webp'
import jardimPapelOliva from '../assets/convites/jardim-entardecer/pecas/papel-oliva.webp'
import jardimLinho from '../assets/convites/jardim-entardecer/pecas/linho.webp'
import jardimDivisor from '../assets/convites/jardim-entardecer/pecas/divisor.webp'
import jardimRenda from '../assets/convites/jardim-entardecer/pecas/moldura-renda.webp'
import jardimLocalIcone from '../assets/convites/jardim-entardecer/pecas/icone-local.webp'
import jardimLocalMoldura from '../assets/convites/jardim-entardecer/pecas/local-moldura.webp'
import jardimFonte from '../assets/convites/jardim-entardecer/pecas/icone-hospedagem.webp'
import jardimArco from '../assets/convites/jardim-entardecer/pecas/aliancas.webp'
import jardimRamo from '../assets/convites/jardim-entardecer/pecas/ramo-programacao.webp'
import jardimConvidados from '../assets/convites/jardim-entardecer/pecas/casal.webp'
import jardimFloresPresentes from '../assets/convites/jardim-entardecer/pecas/flores-presentes.webp'
import jardimRodape from '../assets/convites/jardim-entardecer/pecas/rodape.webp'
import jardimRodapeNoite from '../assets/convites/jardim-entardecer/pecas/rodape-noite.webp'
import jardimAliancasRodape from '../assets/convites/jardim-entardecer/pecas/aliancas-rodape.webp'

/** Moldura do papel */
export type Frame = 'line' | 'arch' | 'double' | 'corners' | 'none'

export type InviteTheme = {
  paper: string
  ink: string
  accent: string
  soft: string
  /** fundo atrás do papel, nos cartões de modelo */
  backdrop: string
}

/**
 * Combinações de papel e tinta. Todas usam só as três cores Pantone da marca
 * (e seus claros/escuros), via variáveis de styles/tokens.css.
 */
export const themes = {
  creme: {
    paper: 'var(--cream-100)',
    ink: 'var(--ink)',
    accent: 'var(--wine)',
    soft: 'var(--cream-200)',
    backdrop: 'var(--cream)',
  },
  champanhe: {
    paper: 'var(--cream)',
    ink: 'var(--wine-700)',
    accent: 'var(--wine)',
    soft: 'var(--cream-200)',
    backdrop: 'var(--cream-200)',
  },
  porcelana: {
    paper: 'var(--paper)',
    ink: 'var(--ink)',
    accent: 'var(--indigo)',
    soft: 'var(--indigo-100)',
    backdrop: 'var(--indigo-100)',
  },
  indigo: {
    paper: 'var(--indigo)',
    ink: 'var(--cream)',
    accent: 'var(--cream)',
    soft: 'var(--indigo-700)',
    backdrop: 'var(--indigo-700)',
  },
  /** papel do modelo Laço de Cetim: marfim medido nas imagens do convite (#E6DFD3) */
  marfim: {
    paper: '#E6DFD3',
    ink: 'var(--wine-700)',
    accent: 'var(--wine)',
    soft: '#D8D0C3',
    backdrop: '#D8CFBF',
  },
  /** papel algodão creme com verde-oliva e dourado */
  oliva: {
    paper: '#F4F1EA',
    ink: '#2F3624',
    accent: '#5D6848',
    soft: '#E6E1D5',
    backdrop: '#DDD7C9',
  },
  vinho: {
    paper: 'var(--wine)',
    ink: 'var(--cream)',
    accent: 'var(--cream)',
    soft: 'var(--wine-700)',
    backdrop: 'var(--wine-700)',
  },
} satisfies Record<string, InviteTheme>

export type ThemeName = keyof typeof themes

export type InviteSample = {
  /** linha curta no topo: "Nosso casamento", "Chá de bebê"... */
  kicker: Text
  /** um nome (aniversariante, bebê) ou dois (casal) */
  names: Text[]
  /** linha de destaque abaixo dos nomes: "15 anos" */
  subtitle?: Text
  invitation: Text
  /** data no formato AAAA-MM-DD; o dia da semana é calculado */
  date: string
  /** horário no formato brasileiro ("16h30", "17h"); é adaptado a cada idioma */
  time: string
  place: Text
  city: Text
}

/**
 * Arte própria de um modelo (imagens e vídeo gerados), quando ele não é só
 * SVG/CSS. A abertura em vídeo termina num quadro que se funde com `cover`.
 */
export type TemplateArt = {
  /** foto da capa pronta, para miniaturas (scripts/capa-modelo.mjs) */
  thumb: string
  opening: {
    video: string
    /** modo opcional: 'envelope' anima o lacre, a aba 3D e o cartão saindo do envelope real */
    mode?: 'video' | 'envelope'
    /** primeiro quadro do vídeo (aparece antes do toque) */
    poster: string
    /** último quadro em alta resolução, alinhado pixel a pixel com o vídeo */
    last: string
    /** tamanho do quadro do vídeo e quadros por segundo (as medidas abaixo usam esses pixels) */
    frame: { width: number; height: number; fps: number }
    /**
     * Onde está o cartãozinho dos nomes em cada quadro, medido no vídeo:
     * [quadro, esquerda, direita, topo, base, opacidade]. Entre as chaves, interpola.
     */
    label: [number, number, number, number, number, number][]
    /**
     * zoom final: a região do quadro (px, proporção 9:16) que vira a capa do
     * convite. A capa mostra o mesmo `last` com o mesmo zoom, então as duas
     * imagens são idênticas na troca.
     */
    zoom: { x: number; y: number; width: number; height: number }
    /**
     * Laço que pode mudar de cor: a cor original (para o seletor), a cor média dele
     * medida no primeiro quadro (0 a 1) e até que segundo ele aparece no vídeo.
     */
    ribbon?: { color: string; base: [number, number, number]; until: number }
  }
  /** peças geradas que substituem os ornamentos SVG no convite (PNG/WebP com fundo transparente) */
  pieces?: ArtPieces
  /** capa interativa Dia / Noite: alterna entre a imagem de dia e a de noite, abrindo conforme o horário */
  dayNight?: {
    /** imagem da capa no modo Dia (alinhada com `opening.last`) */
    day: string
    /** imagem da capa no modo Noite (se omitida, usa `opening.last`) */
    night?: string
    /** cor dos textos da capa no modo Noite */
    nightInk?: string
    /** cor dos textos da capa no modo Dia */
    dayInk?: string
  }
}

export type ArtPieces = {
  /** divisor sob os títulos */
  divider?: string
  /** arabesco do canto esquerdo (o direito é espelhado) */
  corner?: string
  /** alianças da programação */
  rings?: string
  /** desenho do casal na seção do traje (noiva e noivo) */
  couple?: string
  /** variações de diversidade do casal (cabelo crespo/cacheado/liso, duas noivas, dois noivos) */
  coupleMixedCurly?: string
  coupleMixedAfroStraight?: string
  coupleMixedStraightCurly?: string
  coupleBrides?: string
  coupleGrooms?: string
  /** textura do papel (repetida) e do linho (seções coloridas) */
  paper?: string
  linen?: string
  /** borda de papel rasgado (recorte com transparência) entre o papel e o linho */
  torn?: string
  /** buquê em aquarela no centro da confirmação (fundo branco, entra com multiply) */
  bouquet?: string
  /** ícone ou gravura própria no topo de Data e local */
  venueIcon?: string
  /** ilustração do local com moldura exclusiva (ex.: moldura verde-oliva) */
  venueFrame?: string
  /** ícone próprio no topo de Hospedagem */
  staysIcon?: string
  /** arranjo floral na base da seção Presentes */
  giftsFlorals?: string
  /** paisagem panorâmica em aquarela no encerramento */
  footerArt?: string
  /** versão noturna da paisagem do encerramento (acompanha o modo Noite da capa) */
  footerArtNight?: string
  /** ilustração de alianças ou ornamento profissional no topo do encerramento */
  footerRings?: string
  /** textura de papel fibroso para o bloco da contagem regressiva */
  countdownPaper?: string
  /** moldura oval de renda branca bordada real (PNG transparente) sobre a foto do casal */
  photoLaceFrame?: string
  /** ramo vertical em aquarela/ilustração que cresce ao rolar na Programação (PNG transparente) */
  programVine?: string
}

/** Personalidade visual própria do modelo (evita repetir o molde do Laço de Cetim) */
export type TemplateLook = {
  /** estilo da contagem regressiva */
  countdown?: 'band' | 'solid-monogram'
  /** transição entre seções */
  sectionBands?: 'torn' | 'clean'
  /** cartões em Traje, Hospedagem e Presentes */
  cards?: 'flat' | 'elevated'
  /** moldura padrão exclusiva para a foto que o casal importar */
  photoFrame?: 'classic' | 'lace'
  /** confirmação de presença limpa (sem buquê nem cantos repetidos) */
  rsvpStyle?: 'classic' | 'clean'
  /** encerramento claro com paisagem em aquarela (em vez de bloco escuro) */
  footerStyle?: 'dark' | 'scenic'
  /** linha do tempo da programação: padrão ou ramo botânico que cresce ao rolar */
  programStyle?: 'default' | 'vine'
  /** acabamento dos títulos principais e monograma (ex.: fio bordado em relevo) */
  titleStyle?: 'default' | 'embroidered'
}

export type InviteTemplate = {
  id: string
  /** nome em pt-BR (também usado pelo assistente de criação e pelo painel) */
  name: string
  /** nome exibido no site, em cada idioma (leia com templateTitle) */
  title: Text
  /** id da categoria em content/events.ts */
  category: string
  /** pronto para ser escolhido no site; sem isto o modelo fica guardado, sem aparecer */
  ready?: boolean
  /** o primeiro estilo é o principal */
  styles: InviteStyle[]
  description: Text
  ornament: Motif
  frame: Frame
  theme: ThemeName
  sample: InviteSample
  art?: TemplateArt
  look?: TemplateLook
}

const CITY: Text = {
  'pt-BR': 'Exemplo de local',
  'pt-PT': 'Local de exemplo',
  es: 'Lugar de ejemplo',
  en: 'Sample venue',
  it: 'Luogo di esempio',
  fr: "Lieu d'exemple",
}

export const templates: InviteTemplate[] = [
  /* ---------- Casamento ---------- */
  {
    id: 'lirio',
    name: 'Lírio',
    title: { 'pt-BR': 'Lírio', es: 'Lirio', en: 'Lily', it: 'Giglio', fr: 'Lys' },
    category: 'casamento',
    styles: ['classico', 'floral'],
    description: {
      'pt-BR': 'Papel creme, lírios em traço fino e tipografia de convite tradicional em vinho.',
      es: 'Papel crema, lirios de trazo fino y tipografía de invitación tradicional en burdeos.',
      en: 'Cream paper, fine-line lilies and traditional invitation lettering in wine.',
      it: 'Carta crema, gigli a tratto sottile e tipografia da invito classico color bordeaux.',
      fr: 'Papier crème, lys au trait fin et typographie de faire-part traditionnelle bordeaux.',
    },
    ornament: 'lily',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Helena', 'Rafael'],
      invitation: {
        'pt-BR': 'Com a bênção de suas famílias, convidam para a celebração do seu casamento',
        'pt-PT': 'Com a bênção das suas famílias, convidam para a celebração do seu casamento',
        es: 'Con la bendición de sus familias, los invitan a celebrar su boda',
        en: 'Together with their families, they invite you to celebrate their wedding',
        it: 'Con la benedizione delle loro famiglie, vi invitano a celebrare il loro matrimonio',
        fr: 'Avec la bénédiction de leurs familles, ils vous invitent à célébrer leur mariage',
      },
      date: '2027-09-11',
      time: '16h30',
      place: {
        'pt-BR': 'Capela dos Jardins',
        es: 'Capilla de los Jardines',
        en: 'Garden Chapel',
        it: 'Cappella dei Giardini',
        fr: 'Chapelle des Jardins',
      },
      city: CITY,
    },
  },
  {
    id: 'laco-cetim',
    name: 'Laço de Cetim',
    title: {
      'pt-BR': 'Laço de Cetim',
      es: 'Lazo de Satén',
      en: 'Satin Bow',
      it: 'Fiocco di Raso',
      fr: 'Nœud de Satin',
    },
    category: 'casamento',
    ready: true,
    styles: ['classico', 'luxuoso', 'floral'],
    description: {
      'pt-BR': 'Papel marfim com relevo, um laço de cetim vinho que se desfaz e abas que se abrem para flores em aquarela.',
      'pt-PT': 'Papel marfim com relevo, um laço de cetim cor de vinho que se desfaz e abas que se abrem para flores em aguarela.',
      es: 'Papel marfil con relieve, un lazo de satén burdeos que se deshace y solapas que se abren a flores en acuarela.',
      en: 'Embossed ivory paper, a wine satin bow that comes undone and panels that open onto watercolour flowers.',
      it: 'Carta avorio in rilievo, un fiocco di raso bordeaux che si scioglie e ante che si aprono su fiori ad acquerello.',
      fr: 'Papier ivoire gaufré, un nœud de satin bordeaux qui se défait et des volets qui s’ouvrent sur des fleurs à l’aquarelle.',
    },
    ornament: 'lily',
    frame: 'line',
    theme: 'marfim',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Beatriz', 'Henrique'],
      invitation: {
        'pt-BR': 'Com muita alegria, convidam você para celebrar o seu casamento',
        'pt-PT': 'Com muita alegria, convidam-no para celebrar o seu casamento',
        es: 'Con mucha alegría, te invitan a celebrar su boda',
        en: 'With great joy, they invite you to celebrate their wedding',
        it: 'Con grande gioia, vi invitano a celebrare il loro matrimonio',
        fr: 'Avec une grande joie, ils vous invitent à célébrer leur mariage',
      },
      date: '2027-05-15',
      time: '16h',
      place: {
        'pt-BR': 'Igreja de Santa Clara',
        es: 'Iglesia de Santa Clara',
        en: 'Saint Clare Church',
        it: 'Chiesa di Santa Chiara',
        fr: 'Église Sainte-Claire',
      },
      city: CITY,
    },
    art: {
      thumb: lacoCapa,
      opening: {
        video: lacoVideo,
        poster: lacoPoster,
        last: lacoFinal,
        frame: { width: 720, height: 1280, fps: 24 },
        // o cartão fica parado enquanto o laço cai, acompanha a aba direita e some quando ela vira
        label: [
          [0, 241, 480, 325, 451, 1],
          [138, 241, 480, 325, 451, 1],
          [146, 245, 483, 322, 447, 1],
          [154, 251, 489, 319, 444, 1],
          [160, 263, 501, 315, 441, 1],
          [164, 275, 512, 312, 439, 1],
          [168, 296, 522, 309, 440, 0.92],
          [172, 349, 534, 301, 436, 0.6],
          [176, 395, 555, 296, 432, 0.15],
          [178, 421, 563, 292, 428, 0],
        ],
        zoom: { x: 148.095, y: 236.19, width: 424.286, height: 754.286 },
        ribbon: { color: '#742428', base: [0.349, 0.107, 0.11], until: 5.2 },
      },
      pieces: {
        divider: lacoDivisor,
        corner: lacoArabesco,
        rings: lacoAliancas,
        couple: lacoCasal,
        coupleMixedCurly: lacoCasalCrespoCacheada,
        coupleMixedAfroStraight: lacoCasalCrespoLisa,
        coupleMixedStraightCurly: lacoCasalLisoCacheada,
        coupleGrooms: lacoCasalNoivos,
        coupleBrides: lacoCasalNoivas,
        paper: lacoPapel,
        linen: lacoLinho,
        torn: lacoRasgado,
        bouquet: lacoBuque,
      },
    },
  },
  {
    id: 'jardim-entardecer',
    name: 'Jardim ao Entardecer',
    title: {
      'pt-BR': 'Jardim ao Entardecer',
      'pt-PT': 'Jardim ao Entardecer',
      es: 'Jardín al Atardecer',
      en: 'Garden at Dusk',
      it: 'Giardino al Tramonto',
      fr: 'Jardin au Crépuscule',
    },
    category: 'casamento',
    ready: true,
    styles: ['romantico', 'floral', 'classico'],
    description: {
      'pt-BR': 'Envelope em papel fibroso verde-oliva com lacre dourado, capa interativa Dia e Noite em aquarela e ilustrações exclusivas em cada seção.',
      'pt-PT': 'Envelope em papel fibroso verde-oliva com lacre dourado, capa interativa Dia e Noite em aguarela e ilustrações exclusivas em cada secção.',
      es: 'Sobre de papel fibroso verde oliva con sello dorado, portada interactiva Día y Noche en acuarela e ilustraciones exclusivas en cada sección.',
      en: 'Fibrous olive cotton envelope with an aged gold wax seal, interactive Day & Night watercolour cover and bespoke illustrations across every section.',
      it: 'Busta in carta fibrosa verde oliva con sigillo dorato, copertina interattiva Giorno e Notte ad acquerello e illustrazioni esclusive per ogni sezione.',
      fr: 'Enveloppe en papier fibreux vert olive avec sceau doré, couverture interactive Jour et Nuit à l’aquarelle et illustrations dédiées pour chaque section.',
    },
    ornament: 'olive',
    frame: 'line',
    theme: 'oliva',
    look: {
      countdown: 'solid-monogram',
      sectionBands: 'clean',
      cards: 'elevated',
      photoFrame: 'lace',
      rsvpStyle: 'clean',
      footerStyle: 'scenic',
      programStyle: 'vine',
      titleStyle: 'embroidered',
    },
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Clara', 'Matheus'],
      invitation: {
        'pt-BR': 'Com muito amor, convidam você para celebrar o seu casamento',
        'pt-PT': 'Com muito amor, convidam-no para celebrar o seu casamento',
        es: 'Con mucho amor, te invitan a celebrar su boda',
        en: 'With all their love, they invite you to celebrate their wedding',
        it: 'Con tanto amore, vi invitano a celebrare il loro matrimonio',
        fr: 'Avec tout leur amour, ils vous invitent à célébrer leur mariage',
      },
      date: '2027-09-18',
      time: '16h',
      place: {
        'pt-BR': 'Villa dos Ciprestes',
        es: 'Villa de los Cipreses',
        en: 'Cypress Villa',
        it: 'Villa dei Cipressi',
        fr: 'Villa des Cyprès',
      },
      city: CITY,
    },
    art: {
      thumb: jardimCapa,
      opening: {
        video: jardimVideo,
        poster: jardimPoster,
        last: jardimFinalDia,
        frame: { width: 720, height: 1280, fps: 24 },
        // nomes na área limpa acima do envelope; somem suavemente antes de a aba subir
        label: [
          [0, 110, 610, 120, 235, 1],
          [18, 110, 610, 120, 235, 1],
          [34, 110, 610, 120, 235, 0],
        ],
        zoom: { x: 0.36, y: 0.64, width: 719.28, height: 1278.72 },
      },
      dayNight: {
        day: jardimFinalDia,
        night: jardimFinal,
        nightInk: '#F4F1EA',
        dayInk: '#2F3624',
      },
      pieces: {
        paper: jardimPapel,
        countdownPaper: jardimPapelOliva,
        linen: jardimLinho,
        divider: jardimDivisor,
        photoLaceFrame: jardimRenda,
        venueIcon: jardimLocalIcone,
        venueFrame: jardimLocalMoldura,
        staysIcon: jardimFonte,
        rings: jardimArco,
        programVine: jardimRamo,
        couple: jardimConvidados,
        giftsFlorals: jardimFloresPresentes,
        footerArt: jardimRodape,
        footerArtNight: jardimRodapeNoite,
        footerRings: jardimAliancasRodape,
      },
    },
  },
  {
    id: 'lavanda',
    name: 'Lavanda',
    title: { 'pt-BR': 'Lavanda', en: 'Lavender', fr: 'Lavande' },
    category: 'casamento',
    styles: ['romantico', 'floral'],
    description: {
      'pt-BR': 'Ramos de lavanda, moldura em arco e detalhes em vinho sobre papel champanhe.',
      es: 'Ramas de lavanda, marco en arco y detalles en burdeos sobre papel champán.',
      en: 'Lavender sprigs, an arched frame and wine details on champagne paper.',
      it: 'Rametti di lavanda, cornice ad arco e dettagli bordeaux su carta champagne.',
      fr: 'Brins de lavande, cadre en arche et détails bordeaux sur papier champagne.',
    },
    ornament: 'lavender',
    frame: 'arch',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Clara', 'Tomás'],
      invitation: {
        'pt-BR': 'Temos a alegria de convidar você para celebrar o nosso amor',
        'pt-PT': 'Temos a alegria de vos convidar para celebrar o nosso amor',
        es: 'Tenemos la alegría de invitarte a celebrar nuestro amor',
        en: 'With joy, we invite you to celebrate our love',
        it: 'Abbiamo la gioia di invitarvi a celebrare il nostro amore',
        fr: 'Nous avons la joie de vous inviter à célébrer notre amour',
      },
      date: '2027-10-23',
      time: '17h',
      place: {
        'pt-BR': 'Quinta das Flores',
        es: 'Quinta de las Flores',
        en: 'Flower Estate',
        it: 'Tenuta dei Fiori',
        fr: 'Domaine des Fleurs',
      },
      city: CITY,
    },
  },
  {
    id: 'jardim',
    name: 'Jardim',
    title: { 'pt-BR': 'Jardim', es: 'Jardín', en: 'Garden', it: 'Giardino', fr: 'Jardin' },
    category: 'casamento',
    styles: ['floral', 'minimalista'],
    description: {
      'pt-BR': 'Folhagens desenhadas à mão em azul índigo, papel porcelana e muito respiro.',
      'pt-PT': 'Folhagens desenhadas à mão em azul índigo, papel porcelana e muito espaço para respirar.',
      es: 'Follaje dibujado a mano en azul índigo, papel porcelana y mucho aire.',
      en: 'Hand-drawn foliage in indigo blue, porcelain paper and plenty of breathing room.',
      it: 'Fogliame disegnato a mano in blu indaco, carta porcellana e tanto respiro.',
      fr: "Feuillages dessinés à la main en bleu indigo, papier porcelaine et beaucoup d'air.",
    },
    ornament: 'leaves',
    frame: 'line',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Lívia', 'Bruno'],
      invitation: {
        'pt-BR': 'Entre árvores e flores, vamos dizer sim. Venha celebrar com a gente',
        'pt-PT': 'Entre árvores e flores, vamos dizer sim. Venha celebrar connosco',
        es: 'Entre árboles y flores, vamos a decir que sí. Ven a celebrar con nosotros',
        en: 'Among trees and flowers, we will say yes. Come celebrate with us',
        it: 'Tra alberi e fiori, diremo sì. Vieni a festeggiare con noi',
        fr: 'Entre arbres et fleurs, nous dirons oui. Venez célébrer avec nous',
      },
      date: '2027-11-06',
      time: '15h',
      place: {
        'pt-BR': 'Jardim Botânico',
        es: 'Jardín Botánico',
        en: 'Botanical Garden',
        it: 'Orto Botanico',
        fr: 'Jardin botanique',
      },
      city: CITY,
    },
  },
  {
    id: 'sereno',
    name: 'Sereno',
    title: { 'pt-BR': 'Sereno', en: 'Serene', fr: 'Serein' },
    category: 'casamento',
    styles: ['luxuoso', 'moderno'],
    description: {
      'pt-BR': 'Fundo azul índigo profundo, lua crescente e um céu de estrelas em creme.',
      es: 'Fondo azul índigo profundo, luna creciente y un cielo de estrellas en crema.',
      en: 'Deep indigo background, a crescent moon and a sky of cream stars.',
      it: 'Fondo blu indaco profondo, luna crescente e un cielo di stelle color crema.',
      fr: 'Fond bleu indigo profond, croissant de lune et ciel étoilé couleur crème.',
    },
    ornament: 'night',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Marina', 'Pedro'],
      invitation: {
        'pt-BR': 'Sob as estrelas, celebraremos o começo da nossa história',
        'pt-PT': 'Sob as estrelas, celebraremos o início da nossa história',
        es: 'Bajo las estrellas, celebraremos el comienzo de nuestra historia',
        en: 'Under the stars, we will celebrate the beginning of our story',
        it: "Sotto le stelle, festeggeremo l'inizio della nostra storia",
        fr: 'Sous les étoiles, nous célébrerons le début de notre histoire',
      },
      date: '2027-12-04',
      time: '20h',
      place: {
        'pt-BR': 'Terraço do Vale',
        es: 'Terraza del Valle',
        en: 'Valley Terrace',
        it: 'Terrazza della Valle',
        fr: 'Terrasse de la Vallée',
      },
      city: CITY,
    },
  },
  {
    id: 'linha',
    name: 'Linha',
    title: { 'pt-BR': 'Linha', es: 'Línea', en: 'Line', it: 'Linea', fr: 'Ligne' },
    category: 'casamento',
    styles: ['minimalista', 'moderno'],
    description: {
      'pt-BR': 'Composição limpa, uma única linha botânica e serifas elegantes.',
      es: 'Composición limpia, una única línea botánica y serifas elegantes.',
      en: 'A clean layout, a single botanical line and elegant serifs.',
      it: "Composizione pulita, un'unica linea botanica e grazie eleganti.",
      fr: 'Composition épurée, une seule ligne botanique et des empattements élégants.',
    },
    ornament: 'line',
    frame: 'none',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Beatriz', 'Caio'],
      invitation: {
        'pt-BR': 'Convidamos você para o nosso casamento',
        'pt-PT': 'Convidamo-vos para o nosso casamento',
        es: 'Te invitamos a nuestra boda',
        en: 'We invite you to our wedding',
        it: 'Vi invitiamo al nostro matrimonio',
        fr: 'Nous vous invitons à notre mariage',
      },
      date: '2028-01-15',
      time: '11h',
      place: 'Casa Aurora',
      city: CITY,
    },
  },
  {
    id: 'aliancas',
    name: 'Alianças',
    title: { 'pt-BR': 'Alianças', es: 'Alianzas', en: 'Rings', it: 'Fedi', fr: 'Alliances' },
    category: 'casamento',
    styles: ['luxuoso', 'classico'],
    description: {
      'pt-BR': 'Papel vinho, alianças entrelaçadas e letras em creme, com moldura dupla.',
      es: 'Papel burdeos, alianzas entrelazadas y letras en crema, con marco doble.',
      en: 'Wine paper, interlaced rings and cream lettering, with a double frame.',
      it: 'Carta bordeaux, fedi intrecciate e lettere color crema, con doppia cornice.',
      fr: 'Papier bordeaux, alliances entrelacées et lettres crème, avec double cadre.',
    },
    ornament: 'rings',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Nosso casamento',
        'pt-PT': 'O nosso casamento',
        es: 'Nuestra boda',
        en: 'Our wedding',
        it: 'Il nostro matrimonio',
        fr: 'Notre mariage',
      },
      names: ['Isadora', 'Gabriel'],
      invitation: {
        'pt-BR': 'Unidos pelo amor, convidam para a cerimônia e a recepção',
        'pt-PT': 'Unidos pelo amor, convidam para a cerimónia e a receção',
        es: 'Unidos por el amor, los invitan a la ceremonia y la recepción',
        en: 'United in love, they invite you to the ceremony and reception',
        it: "Uniti dall'amore, vi invitano alla cerimonia e al ricevimento",
        fr: "Unis par l'amour, ils vous convient à la cérémonie et à la réception",
      },
      date: '2027-08-21',
      time: '18h',
      place: {
        'pt-BR': 'Salão Imperial',
        es: 'Salón Imperial',
        en: 'Imperial Hall',
        it: 'Salone Imperiale',
        fr: 'Salon Impérial',
      },
      city: CITY,
    },
  },

  /* ---------- Noivado ---------- */
  {
    id: 'pedido',
    name: 'Pedido',
    title: { 'pt-BR': 'Pedido', es: 'Propuesta', en: 'Proposal', it: 'Proposta', fr: 'Demande' },
    category: 'noivado',
    styles: ['romantico', 'classico'],
    description: {
      'pt-BR': 'Anel solitário em traço fino sobre papel champanhe, com textos em vinho.',
      es: 'Anillo solitario de trazo fino sobre papel champán, con textos en burdeos.',
      en: 'A fine-line solitaire ring on champagne paper, with wine lettering.',
      it: 'Anello solitario a tratto sottile su carta champagne, con testi bordeaux.',
      fr: 'Bague solitaire au trait fin sur papier champagne, textes bordeaux.',
    },
    ornament: 'diamond',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Noivamos!',
        'pt-PT': 'Ficámos noivos!',
        es: '¡Nos comprometimos!',
        en: "We're engaged!",
        it: 'Ci siamo fidanzati!',
        fr: 'Nous sommes fiancés !',
      },
      names: ['Laura', 'Diego'],
      invitation: {
        'pt-BR': 'Ele pediu, ela disse sim. Venha brindar com a gente esse novo capítulo',
        'pt-PT': 'Ele pediu, ela disse sim. Venha brindar connosco a este novo capítulo',
        es: 'Él lo pidió, ella dijo que sí. Ven a brindar con nosotros por este nuevo capítulo',
        en: 'He asked, she said yes. Come raise a glass with us to this new chapter',
        it: "Lui l'ha chiesto, lei ha detto sì. Vieni a brindare con noi a questo nuovo capitolo",
        fr: 'Il a demandé, elle a dit oui. Venez trinquer avec nous à ce nouveau chapitre',
      },
      date: '2027-05-15',
      time: '19h',
      place: {
        'pt-BR': 'Varanda da Serra',
        es: 'Terraza de la Sierra',
        en: 'Mountain Veranda',
        it: 'Veranda dei Monti',
        fr: 'Véranda de la Montagne',
      },
      city: CITY,
    },
  },
  {
    id: 'brinde',
    name: 'Brinde',
    title: { 'pt-BR': 'Brinde', es: 'Brindis', en: 'Toast', it: 'Brindisi', fr: 'Toast' },
    category: 'noivado',
    styles: ['moderno', 'minimalista'],
    description: {
      'pt-BR': 'Cantoneiras geométricas, muito espaço em branco e acentos em azul índigo.',
      es: 'Esquineros geométricos, mucho espacio en blanco y acentos en azul índigo.',
      en: 'Geometric corners, generous white space and indigo blue accents.',
      it: 'Angoli geometrici, tanto spazio bianco e accenti blu indaco.',
      fr: 'Coins géométriques, beaucoup de blanc et touches de bleu indigo.',
    },
    ornament: 'sparkle',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Festa de noivado',
        es: 'Fiesta de compromiso',
        en: 'Engagement party',
        it: 'Festa di fidanzamento',
        fr: 'Fête de fiançailles',
      },
      names: ['Ana', 'Lucas'],
      invitation: {
        'pt-BR': 'Um jantar entre amigos para celebrar o nosso noivado',
        es: 'Una cena entre amigos para celebrar nuestro compromiso',
        en: 'A dinner among friends to celebrate our engagement',
        it: 'Una cena tra amici per festeggiare il nostro fidanzamento',
        fr: 'Un dîner entre amis pour célébrer nos fiançailles',
      },
      date: '2027-06-12',
      time: '20h',
      place: {
        'pt-BR': 'Restaurante Alameda',
        en: 'Alameda Restaurant',
        it: 'Ristorante Alameda',
        fr: 'Restaurant Alameda',
      },
      city: CITY,
    },
  },
  {
    id: 'promessa',
    name: 'Promessa',
    title: { 'pt-BR': 'Promessa', es: 'Promesa', en: 'Promise', fr: 'Promesse' },
    category: 'noivado',
    styles: ['floral', 'romantico'],
    description: {
      'pt-BR': 'Lírios delicados em vinho e moldura em arco, para um anúncio cheio de carinho.',
      es: 'Delicados lirios en burdeos y marco en arco, para un anuncio lleno de cariño.',
      en: 'Delicate wine lilies and an arched frame, for an announcement full of affection.',
      it: "Delicati gigli bordeaux e cornice ad arco, per un annuncio pieno d'affetto.",
      fr: 'Lys délicats bordeaux et cadre en arche, pour une annonce pleine de tendresse.',
    },
    ornament: 'lily',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Noivado',
        es: 'Compromiso',
        en: 'Engagement',
        it: 'Fidanzamento',
        fr: 'Fiançailles',
      },
      names: ['Júlia', 'Mateus'],
      invitation: {
        'pt-BR': 'Com alegria, convidamos você para celebrar o nosso noivado',
        'pt-PT': 'Com alegria, convidamo-vos para celebrar o nosso noivado',
        es: 'Con alegría, te invitamos a celebrar nuestro compromiso',
        en: 'With joy, we invite you to celebrate our engagement',
        it: 'Con gioia, vi invitiamo a festeggiare il nostro fidanzamento',
        fr: 'Avec joie, nous vous invitons à célébrer nos fiançailles',
      },
      date: '2027-04-24',
      time: '17h',
      place: {
        'pt-BR': 'Casa de Campo',
        en: 'Country House',
        it: 'Casa di Campagna',
        fr: 'Maison de Campagne',
      },
      city: CITY,
    },
  },
  {
    id: 'solitario',
    name: 'Solitário',
    title: { 'pt-BR': 'Solitário', es: 'Solitario', en: 'Solitaire', it: 'Solitario', fr: 'Solitaire' },
    category: 'noivado',
    styles: ['luxuoso', 'moderno'],
    description: {
      'pt-BR': 'Fundo índigo, anel em creme e moldura dupla para uma noite especial.',
      es: 'Fondo índigo, anillo en crema y marco doble para una noche especial.',
      en: 'Indigo background, a cream ring and a double frame for a special evening.',
      it: 'Fondo indaco, anello color crema e doppia cornice per una serata speciale.',
      fr: 'Fond indigo, bague crème et double cadre pour une soirée spéciale.',
    },
    ornament: 'diamond',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Noite de noivado',
        es: 'Noche de compromiso',
        en: 'Engagement night',
        it: 'Serata di fidanzamento',
        fr: 'Soirée de fiançailles',
      },
      names: ['Valentina', 'Enzo'],
      invitation: {
        'pt-BR': 'Venha celebrar conosco a promessa de uma vida a dois',
        'pt-PT': 'Venha celebrar connosco a promessa de uma vida a dois',
        es: 'Ven a celebrar con nosotros la promesa de una vida juntos',
        en: 'Come celebrate with us the promise of a life together',
        it: 'Vieni a celebrare con noi la promessa di una vita insieme',
        fr: "Venez célébrer avec nous la promesse d'une vie à deux",
      },
      date: '2027-07-10',
      time: '21h',
      place: {
        'pt-BR': 'Rooftop Aurora',
        es: 'Azotea Aurora',
        en: 'Aurora Rooftop',
        it: 'Terrazza Aurora',
      },
      city: CITY,
    },
  },

  /* ---------- Aniversário ---------- */
  {
    id: 'baloes',
    name: 'Balões',
    title: { 'pt-BR': 'Balões', es: 'Globos', en: 'Balloons', it: 'Palloncini', fr: 'Ballons' },
    category: 'aniversario',
    styles: ['moderno', 'minimalista'],
    description: {
      'pt-BR': 'Balões em traço fino e cantoneiras geométricas em azul índigo.',
      es: 'Globos de trazo fino y esquineros geométricos en azul índigo.',
      en: 'Fine-line balloons and geometric corners in indigo blue.',
      it: 'Palloncini a tratto sottile e angoli geometrici blu indaco.',
      fr: 'Ballons au trait fin et coins géométriques bleu indigo.',
    },
    ornament: 'balloons',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Vem comemorar',
        'pt-PT': 'Vem festejar',
        es: 'Ven a celebrar',
        en: 'Come celebrate',
        it: 'Vieni a festeggiare',
        fr: 'Viens faire la fête',
      },
      names: ['Sofia'],
      subtitle: {
        'pt-BR': '30 anos',
        es: '30 años',
        en: '30 years',
        it: '30 anni',
        fr: '30 ans',
      },
      invitation: {
        'pt-BR': 'Mais um ano de vida, de amigos e de histórias. Vem celebrar comigo',
        es: 'Un año más de vida, de amigos y de historias. Ven a celebrar conmigo',
        en: 'Another year of life, friends and stories. Come celebrate with me',
        it: 'Un altro anno di vita, di amici e di storie. Vieni a festeggiare con me',
        fr: "Une année de plus, d'amis et d'histoires. Viens la fêter avec moi",
      },
      date: '2027-03-20',
      time: '20h',
      place: {
        'pt-BR': 'Bistrô Central',
        'pt-PT': 'Bistro Central',
        es: 'Bistró Central',
        en: 'Central Bistro',
        it: 'Bistrot Centrale',
        fr: 'Bistrot Central',
      },
      city: CITY,
    },
  },
  {
    id: 'debutante',
    name: 'Debutante',
    title: { 'pt-BR': 'Debutante', es: 'Quinceañera', it: 'Debuttante', fr: 'Débutante' },
    category: 'aniversario',
    styles: ['luxuoso', 'classico'],
    description: {
      'pt-BR': 'Papel vinho, moldura dupla e louros em creme para uma festa de 15 anos.',
      es: 'Papel burdeos, marco doble y laureles en crema para una fiesta de quince años.',
      en: 'Wine paper, a double frame and cream laurels for a fifteenth birthday party.',
      it: 'Carta bordeaux, doppia cornice e alloro color crema per una festa dei 15 anni.',
      fr: 'Papier bordeaux, double cadre et lauriers crème pour une fête de 15 ans.',
    },
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Meus 15 anos',
        'pt-PT': 'Os meus 15 anos',
        es: 'Mis 15 años',
        en: 'My fifteenth birthday',
        it: 'I miei 15 anni',
        fr: 'Mes 15 ans',
      },
      names: ['Manuela'],
      subtitle: {
        'pt-BR': 'Quinze anos',
        es: 'Quince años',
        en: 'Fifteen',
        it: 'Quindici anni',
        fr: 'Quinze ans',
      },
      invitation: {
        'pt-BR': 'Com muita alegria, convido você para a noite dos meus quinze anos',
        'pt-PT': 'Com muita alegria, convido-te para a noite dos meus quinze anos',
        es: 'Con mucha alegría, te invito a la noche de mis quince años',
        en: 'With great joy, I invite you to the night of my fifteenth birthday',
        it: 'Con tanta gioia, ti invito alla serata dei miei quindici anni',
        fr: "Avec beaucoup de joie, je t'invite à la soirée de mes quinze ans",
      },
      date: '2027-08-07',
      time: '21h',
      place: {
        'pt-BR': 'Espaço Cristal',
        es: 'Espacio Cristal',
        en: 'Crystal Hall',
        it: 'Spazio Cristallo',
        fr: 'Espace Cristal',
      },
      city: CITY,
    },
  },
  {
    id: 'florescer',
    name: 'Florescer',
    title: { 'pt-BR': 'Florescer', es: 'Florecer', en: 'Blossom', it: 'Fioritura', fr: 'Floraison' },
    category: 'aniversario',
    styles: ['floral', 'romantico'],
    description: {
      'pt-BR': 'Ramos de lavanda e moldura em arco sobre papel creme.',
      es: 'Ramas de lavanda y marco en arco sobre papel crema.',
      en: 'Lavender sprigs and an arched frame on cream paper.',
      it: 'Rametti di lavanda e cornice ad arco su carta crema.',
      fr: 'Brins de lavande et cadre en arche sur papier crème.',
    },
    ornament: 'lavender',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Aniversário',
        es: 'Cumpleaños',
        en: 'Birthday',
        it: 'Compleanno',
        fr: 'Anniversaire',
      },
      names: ['Cecília'],
      subtitle: {
        'pt-BR': '60 anos',
        es: '60 años',
        en: '60 years',
        it: '60 anni',
        fr: '60 ans',
      },
      invitation: {
        'pt-BR': 'Família e amigos queridos, venham celebrar comigo seis décadas de vida',
        es: 'Familia y amigos queridos, vengan a celebrar conmigo seis décadas de vida',
        en: 'Dear family and friends, come celebrate six decades of life with me',
        it: 'Cari familiari e amici, venite a festeggiare con me sei decenni di vita',
        fr: 'Chère famille, chers amis, venez célébrer avec moi six décennies de vie',
      },
      date: '2027-05-29',
      time: '13h',
      place: {
        'pt-BR': 'Sítio das Palmeiras',
        'pt-PT': 'Quinta das Palmeiras',
        es: 'Finca Las Palmeras',
        en: 'Palm Grove Farm',
        it: 'Tenuta delle Palme',
        fr: 'Domaine des Palmiers',
      },
      city: CITY,
    },
  },
  {
    id: 'confete',
    name: 'Confete',
    title: { 'pt-BR': 'Confete', es: 'Confeti', en: 'Confetti', it: 'Coriandoli', fr: 'Confettis' },
    category: 'aniversario',
    styles: ['moderno', 'luxuoso'],
    description: {
      'pt-BR': 'Fundo índigo com brilhos em creme, para festas à noite.',
      es: 'Fondo índigo con destellos en crema, para fiestas de noche.',
      en: 'Indigo background with cream sparkles, for evening parties.',
      it: 'Fondo indaco con scintille color crema, per feste serali.',
      fr: 'Fond indigo aux éclats crème, pour les fêtes du soir.',
    },
    ornament: 'sparkle',
    frame: 'none',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Festa de aniversário',
        es: 'Fiesta de cumpleaños',
        en: 'Birthday party',
        it: 'Festa di compleanno',
        fr: "Fête d'anniversaire",
      },
      names: ['Miguel'],
      subtitle: {
        'pt-BR': '40 anos',
        es: '40 años',
        en: '40 years',
        it: '40 anni',
        fr: '40 ans',
      },
      invitation: {
        'pt-BR': 'Separe a roupa de festa: vamos comemorar até tarde',
        'pt-PT': 'Prepare a roupa de festa: vamos festejar até tarde',
        es: 'Prepara tu ropa de fiesta: vamos a celebrar hasta tarde',
        en: "Get your party outfit ready: we're celebrating until late",
        it: "Prepara l'abito della festa: festeggeremo fino a tardi",
        fr: "Sortez vos tenues de fête : on célèbre jusqu'au bout de la nuit",
      },
      date: '2027-10-16',
      time: '22h',
      place: {
        'pt-BR': 'Clube Estação',
        es: 'Club Estación',
        en: 'Station Club',
        it: 'Club Stazione',
        fr: 'Club de la Gare',
      },
      city: CITY,
    },
  },

  /* ---------- Chá de bebê ---------- */
  {
    id: 'mobile',
    name: 'Móbile',
    title: { 'pt-BR': 'Móbile', 'pt-PT': 'Móbil', es: 'Móvil', en: 'Mobile', it: 'Giostrina', fr: 'Mobile' },
    category: 'cha-de-bebe',
    styles: ['romantico', 'minimalista'],
    description: {
      'pt-BR': 'Móbile de berço com lua, estrela e nuvem, em índigo sobre papel porcelana.',
      'pt-PT': 'Móbil de berço com lua, estrela e nuvem, em índigo sobre papel porcelana.',
      es: 'Móvil de cuna con luna, estrella y nube, en índigo sobre papel porcelana.',
      en: 'A crib mobile with moon, star and cloud, in indigo on porcelain paper.',
      it: 'Giostrina da culla con luna, stella e nuvola, in indaco su carta porcellana.',
      fr: 'Mobile de berceau avec lune, étoile et nuage, en indigo sur papier porcelaine.',
    },
    ornament: 'mobile',
    frame: 'arch',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Chá de bebê',
        'pt-PT': 'Chá de bebé',
        es: 'Baby shower',
        en: 'Baby shower',
        it: 'Baby shower',
        fr: 'Baby shower',
      },
      names: ['Theo'],
      subtitle: {
        'pt-BR': 'está chegando',
        'pt-PT': 'está a chegar',
        es: 'ya viene',
        en: 'is on the way',
        it: 'sta arrivando',
        fr: 'arrive bientôt',
      },
      invitation: {
        'pt-BR': 'Com muito amor, esperamos você para celebrar a chegada do nosso pequeno',
        'pt-PT': 'Com muito amor, esperamos por si para celebrar a chegada do nosso pequenino',
        es: 'Con mucho amor, te esperamos para celebrar la llegada de nuestro pequeño',
        en: "With so much love, we hope you'll join us to celebrate our little one's arrival",
        it: "Con tanto amore, ti aspettiamo per festeggiare l'arrivo del nostro piccolo",
        fr: "Avec tout notre amour, nous vous attendons pour fêter l'arrivée de notre petit",
      },
      date: '2027-04-10',
      time: '15h',
      place: {
        'pt-BR': 'Casa da Vovó',
        'pt-PT': 'Casa da Avó',
        es: 'Casa de la Abuela',
        en: "Grandma's House",
        it: 'Casa della Nonna',
        fr: 'Chez Mamie',
      },
      city: CITY,
    },
  },
  {
    id: 'ninho',
    name: 'Ninho',
    title: { 'pt-BR': 'Ninho', es: 'Nido', en: 'Nest', it: 'Nido', fr: 'Nid' },
    category: 'cha-de-bebe',
    styles: ['floral', 'classico'],
    description: {
      'pt-BR': 'Folhagens em vinho e moldura fina sobre papel creme.',
      es: 'Follaje en burdeos y marco fino sobre papel crema.',
      en: 'Wine foliage and a fine frame on cream paper.',
      it: 'Fogliame bordeaux e cornice sottile su carta crema.',
      fr: 'Feuillages bordeaux et cadre fin sur papier crème.',
    },
    ornament: 'leaves',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Chá de bebê',
        'pt-PT': 'Chá de bebé',
        es: 'Baby shower',
        en: 'Baby shower',
        it: 'Baby shower',
        fr: 'Baby shower',
      },
      names: ['Alice'],
      subtitle: {
        'pt-BR': 'vem aí',
        es: 'ya llega',
        en: 'is coming',
        it: 'sta per arrivare',
        fr: 'arrive',
      },
      invitation: {
        'pt-BR': 'Preparamos uma tarde especial para esperar a Alice ao lado de quem amamos',
        'pt-PT': 'Preparámos uma tarde especial para esperar a Alice ao lado de quem amamos',
        es: 'Preparamos una tarde especial para esperar a Alice junto a quienes queremos',
        en: "We've planned a special afternoon to welcome Alice with the people we love",
        it: 'Abbiamo preparato un pomeriggio speciale per aspettare Alice insieme a chi amiamo',
        fr: 'Nous avons préparé un après-midi spécial pour attendre Alice entourés de ceux que nous aimons',
      },
      date: '2027-06-19',
      time: '16h',
      place: {
        'pt-BR': 'Jardim da Família',
        es: 'Jardín de la Familia',
        en: 'Family Garden',
        it: 'Giardino di Famiglia',
        fr: 'Jardin de la Famille',
      },
      city: CITY,
    },
  },
  {
    id: 'sonho',
    name: 'Sonho',
    title: { 'pt-BR': 'Sonho', es: 'Sueño', en: 'Dream', it: 'Sogno', fr: 'Rêve' },
    category: 'cha-de-bebe',
    styles: ['moderno', 'luxuoso'],
    description: {
      'pt-BR': 'Noite índigo com lua e estrelas, para um chá delicado ao entardecer.',
      es: 'Noche índigo con luna y estrellas, para un baby shower delicado al atardecer.',
      en: 'An indigo night with moon and stars, for a gentle shower at dusk.',
      it: 'Notte indaco con luna e stelle, per un baby shower delicato al tramonto.',
      fr: 'Nuit indigo avec lune et étoiles, pour une douce baby shower au crépuscule.',
    },
    ornament: 'night',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Chá de bebê',
        'pt-PT': 'Chá de bebé',
        es: 'Baby shower',
        en: 'Baby shower',
        it: 'Baby shower',
        fr: 'Baby shower',
      },
      names: ['Davi'],
      subtitle: {
        'pt-BR': 'um sonho a caminho',
        es: 'un sueño en camino',
        en: 'a dream on the way',
        it: 'un sogno in arrivo',
        fr: 'un rêve en chemin',
      },
      invitation: {
        'pt-BR': 'Venha celebrar com a gente a espera mais doce das nossas vidas',
        'pt-PT': 'Venha celebrar connosco a espera mais doce das nossas vidas',
        es: 'Ven a celebrar con nosotros la espera más dulce de nuestras vidas',
        en: 'Come celebrate with us the sweetest wait of our lives',
        it: "Vieni a celebrare con noi l'attesa più dolce della nostra vita",
        fr: 'Venez célébrer avec nous la plus douce attente de notre vie',
      },
      date: '2027-09-25',
      time: '17h',
      place: {
        'pt-BR': 'Varanda do Lago',
        es: 'Terraza del Lago',
        en: 'Lakeside Veranda',
        it: 'Veranda sul Lago',
        fr: 'Véranda du Lac',
      },
      city: CITY,
    },
  },
  {
    id: 'nuvem',
    name: 'Nuvem',
    title: { 'pt-BR': 'Nuvem', es: 'Nube', en: 'Cloud', it: 'Nuvola', fr: 'Nuage' },
    category: 'cha-de-bebe',
    styles: ['minimalista', 'romantico'],
    description: {
      'pt-BR': 'Móbile em vinho sobre papel champanhe, sem moldura, leve e acolhedor.',
      'pt-PT': 'Móbil em vinho sobre papel champanhe, sem moldura, leve e acolhedor.',
      es: 'Móvil en burdeos sobre papel champán, sin marco, ligero y acogedor.',
      en: 'A wine mobile on champagne paper, frameless, light and welcoming.',
      it: 'Giostrina bordeaux su carta champagne, senza cornice, leggera e accogliente.',
      fr: 'Mobile bordeaux sur papier champagne, sans cadre, léger et chaleureux.',
    },
    ornament: 'mobile',
    frame: 'none',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Chá de bebê',
        'pt-PT': 'Chá de bebé',
        es: 'Baby shower',
        en: 'Baby shower',
        it: 'Baby shower',
        fr: 'Baby shower',
      },
      names: ['Helena'],
      subtitle: {
        'pt-BR': 'logo, logo',
        'pt-PT': 'muito em breve',
        es: 'muy pronto',
        en: 'any day now',
        it: 'tra pochissimo',
        fr: 'très bientôt',
      },
      invitation: {
        'pt-BR': 'Fraldas, abraços e muito carinho: venha participar desse momento',
        'pt-PT': 'Fraldas, abraços e muito carinho: venha fazer parte deste momento',
        es: 'Pañales, abrazos y mucho cariño: ven a compartir este momento',
        en: 'Diapers, hugs and lots of love: come be part of this moment',
        it: 'Pannolini, abbracci e tanto affetto: vieni a condividere questo momento',
        fr: 'Couches, câlins et beaucoup de tendresse : venez partager ce moment',
      },
      date: '2027-11-13',
      time: '14h',
      place: {
        'pt-BR': 'Salão do Condomínio',
        es: 'Salón del Condominio',
        en: 'Community Hall',
        it: 'Sala Condominiale',
        fr: 'Salle de la Résidence',
      },
      city: CITY,
    },
  },

  /* ---------- Chá revelação ---------- */
  {
    id: 'segredo',
    name: 'Segredo',
    title: { 'pt-BR': 'Segredo', es: 'Secreto', en: 'Secret', it: 'Segreto', fr: 'Secret' },
    category: 'cha-revelacao',
    styles: ['moderno', 'minimalista'],
    description: {
      'pt-BR': 'Caixa-surpresa em traço fino e cantoneiras geométricas em índigo.',
      es: 'Caja sorpresa de trazo fino y esquineros geométricos en índigo.',
      en: 'A fine-line surprise box and geometric corners in indigo.',
      it: 'Scatola a sorpresa a tratto sottile e angoli geometrici indaco.',
      fr: 'Boîte surprise au trait fin et coins géométriques indigo.',
    },
    ornament: 'reveal',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Chá revelação',
        'pt-PT': 'Festa de revelação',
        es: 'Revelación de género',
        en: 'Gender reveal',
        it: 'Gender reveal',
        fr: 'Gender reveal',
      },
      names: [{
        'pt-BR': 'Menino ou menina?',
        es: '¿Niño o niña?',
        en: 'Boy or girl?',
        it: 'Maschio o femmina?',
        fr: 'Fille ou garçon ?',
      }],
      invitation: {
        'pt-BR': 'O segredo está guardado. Venha descobrir com a gente!',
        'pt-PT': 'O segredo está guardado. Venha descobri-lo connosco!',
        es: 'El secreto está guardado. ¡Ven a descubrirlo con nosotros!',
        en: 'The secret is safe. Come find out with us!',
        it: 'Il segreto è custodito. Vieni a scoprirlo con noi!',
        fr: 'Le secret est bien gardé. Venez le découvrir avec nous !',
      },
      date: '2027-03-13',
      time: '16h',
      place: {
        'pt-BR': 'Casa dos Pais',
        es: 'Casa de los Padres',
        en: "Parents' House",
        it: 'Casa dei Genitori',
        fr: 'Maison des Parents',
      },
      city: CITY,
    },
  },
  {
    id: 'surpresa',
    name: 'Surpresa',
    title: { 'pt-BR': 'Surpresa', es: 'Sorpresa', en: 'Surprise', it: 'Sorpresa', fr: 'Surprise' },
    category: 'cha-revelacao',
    styles: ['romantico', 'classico'],
    description: {
      'pt-BR': 'Papel champanhe, laço e estrelas em vinho, com moldura fina.',
      es: 'Papel champán, lazo y estrellas en burdeos, con marco fino.',
      en: 'Champagne paper, a bow and wine stars, with a fine frame.',
      it: 'Carta champagne, fiocco e stelle bordeaux, con cornice sottile.',
      fr: 'Papier champagne, nœud et étoiles bordeaux, cadre fin.',
    },
    ornament: 'reveal',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Chá revelação',
        'pt-PT': 'Festa de revelação',
        es: 'Revelación de género',
        en: 'Gender reveal',
        it: 'Gender reveal',
        fr: 'Gender reveal',
      },
      names: [{
        'pt-BR': 'Ele ou ela?',
        es: '¿Él o ella?',
        en: 'He or she?',
        it: 'Lui o lei?',
        fr: 'Il ou elle ?',
      }],
      invitation: {
        'pt-BR': 'Contagem regressiva para o momento mais esperado. Vem torcer com a gente',
        'pt-PT': 'Contagem decrescente para o momento mais esperado. Vem torcer connosco',
        es: 'Cuenta regresiva para el momento más esperado. Ven a apostar con nosotros',
        en: 'Counting down to the most awaited moment. Come cheer with us',
        it: 'Conto alla rovescia per il momento più atteso. Vieni a fare il tifo con noi',
        fr: 'Compte à rebours vers le moment tant attendu. Viens faire tes pronostics avec nous',
      },
      date: '2027-05-08',
      time: '15h',
      place: {
        'pt-BR': 'Quintal da Família',
        es: 'Patio de la Familia',
        en: 'Family Backyard',
        it: 'Cortile di Famiglia',
        fr: 'Jardin familial',
      },
      city: CITY,
    },
  },
  {
    id: 'constelacao',
    name: 'Constelação',
    title: { 'pt-BR': 'Constelação', es: 'Constelación', en: 'Constellation', it: 'Costellazione', fr: 'Constellation' },
    category: 'cha-revelacao',
    styles: ['luxuoso', 'moderno'],
    description: {
      'pt-BR': 'Céu vinho estrelado e moldura dupla, para uma revelação ao anoitecer.',
      es: 'Cielo burdeos estrellado y marco doble, para una revelación al anochecer.',
      en: 'A starry wine sky and a double frame, for a reveal at nightfall.',
      it: 'Cielo bordeaux stellato e doppia cornice, per una rivelazione al calar della sera.',
      fr: 'Ciel bordeaux étoilé et double cadre, pour une révélation à la tombée de la nuit.',
    },
    ornament: 'night',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Chá revelação',
        'pt-PT': 'Festa de revelação',
        es: 'Revelación de género',
        en: 'Gender reveal',
        it: 'Gender reveal',
        fr: 'Gender reveal',
      },
      names: [{
        'pt-BR': 'O grande segredo',
        es: 'El gran secreto',
        en: 'The big secret',
        it: 'Il grande segreto',
        fr: 'Le grand secret',
      }],
      invitation: {
        'pt-BR': 'Sob as estrelas, vamos descobrir quem está chegando',
        'pt-PT': 'Sob as estrelas, vamos descobrir quem está a chegar',
        es: 'Bajo las estrellas, vamos a descubrir quién está por llegar',
        en: "Under the stars, we'll find out who is on the way",
        it: 'Sotto le stelle, scopriremo chi sta arrivando',
        fr: 'Sous les étoiles, nous découvrirons qui va arriver',
      },
      date: '2027-07-24',
      time: '19h',
      place: {
        'pt-BR': 'Terraço das Luzes',
        es: 'Terraza de las Luces',
        en: 'Terrace of Lights',
        it: 'Terrazza delle Luci',
        fr: 'Terrasse des Lumières',
      },
      city: CITY,
    },
  },
  {
    id: 'botao',
    name: 'Botão',
    title: { 'pt-BR': 'Botão', es: 'Capullo', en: 'Bud', it: 'Bocciolo', fr: 'Bouton' },
    category: 'cha-revelacao',
    styles: ['floral', 'romantico'],
    description: {
      'pt-BR': 'Lírios em botão e moldura em arco sobre papel creme.',
      es: 'Lirios en botón y marco en arco sobre papel crema.',
      en: 'Budding lilies and an arched frame on cream paper.',
      it: 'Gigli in boccio e cornice ad arco su carta crema.',
      fr: 'Lys en bouton et cadre en arche sur papier crème.',
    },
    ornament: 'lily',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Chá revelação',
        'pt-PT': 'Festa de revelação',
        es: 'Revelación de género',
        en: 'Gender reveal',
        it: 'Gender reveal',
        fr: 'Gender reveal',
      },
      names: [{
        'pt-BR': 'Florzinha ou florzinho?',
        es: '¿Florecita o florecito?',
        en: 'Pink or blue?',
        it: 'Fiocco rosa o azzurro?',
        fr: 'Rose ou bleu ?',
      }],
      invitation: {
        'pt-BR': 'Uma tarde de carinho para revelar a novidade mais linda do ano',
        es: 'Una tarde de cariño para revelar la noticia más linda del año',
        en: 'An afternoon of love to reveal the loveliest news of the year',
        it: "Un pomeriggio d'affetto per svelare la notizia più bella dell'anno",
        fr: "Un après-midi de tendresse pour dévoiler la plus belle nouvelle de l'année",
      },
      date: '2027-09-11',
      time: '16h',
      place: {
        'pt-BR': 'Jardim das Hortênsias',
        es: 'Jardín de las Hortensias',
        en: 'Hydrangea Garden',
        it: 'Giardino delle Ortensie',
        fr: 'Jardin des Hortensias',
      },
      city: CITY,
    },
  },

  /* ---------- Chá de panela ---------- */
  {
    id: 'bule',
    name: 'Bule',
    title: { 'pt-BR': 'Bule', es: 'Tetera', en: 'Teapot', it: 'Teiera', fr: 'Théière' },
    category: 'cha-de-panela',
    styles: ['romantico', 'classico'],
    description: {
      'pt-BR': 'Bule com coração em traço fino, papel champanhe e detalhes em vinho.',
      es: 'Tetera con corazón de trazo fino, papel champán y detalles en burdeos.',
      en: 'A fine-line teapot with a heart, champagne paper and wine details.',
      it: 'Teiera con cuore a tratto sottile, carta champagne e dettagli bordeaux.',
      fr: 'Théière au cœur au trait fin, papier champagne et détails bordeaux.',
    },
    ornament: 'teapot',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Chá de panela',
        'pt-PT': 'Chá de cozinha',
        es: 'Despedida de soltera',
        en: 'Bridal shower',
        it: 'Festa della sposa',
        fr: 'Bridal shower',
      },
      names: ['Carol'],
      subtitle: {
        'pt-BR': 'casa nova à vista',
        es: 'casa nueva a la vista',
        en: 'a new home ahead',
        it: 'casa nuova in vista',
        fr: 'nouvelle maison en vue',
      },
      invitation: {
        'pt-BR': 'Vamos montar juntas a cozinha dos sonhos? Venha para uma tarde de chá e risadas',
        'pt-PT': 'Vamos montar juntas a cozinha dos sonhos? Venha para uma tarde de chá e gargalhadas',
        es: '¿Armamos juntas la cocina soñada? Ven a una tarde de té y risas',
        en: 'Shall we build the dream kitchen together? Join us for an afternoon of tea and laughter',
        it: 'Arrediamo insieme la cucina dei sogni? Vieni a un pomeriggio di tè e risate',
        fr: 'Et si on équipait ensemble la cuisine de ses rêves ? Venez pour un après-midi de thé et de rires',
      },
      date: '2027-04-17',
      time: '15h',
      place: {
        'pt-BR': 'Casa da Madrinha',
        es: 'Casa de la Madrina',
        en: "The Maid of Honor's House",
        it: 'Casa della Testimone',
        fr: 'Maison de la Témoin',
      },
      city: CITY,
    },
  },
  {
    id: 'casa-nova',
    name: 'Casa nova',
    title: { 'pt-BR': 'Casa nova', es: 'Casa nueva', en: 'New home', it: 'Casa nuova', fr: 'Nouveau nid' },
    category: 'cha-de-panela',
    styles: ['minimalista', 'moderno'],
    description: {
      'pt-BR': 'Bule em índigo, cantoneiras geométricas e papel porcelana.',
      es: 'Tetera en índigo, esquineros geométricos y papel porcelana.',
      en: 'An indigo teapot, geometric corners and porcelain paper.',
      it: 'Teiera indaco, angoli geometrici e carta porcellana.',
      fr: 'Théière indigo, coins géométriques et papier porcelaine.',
    },
    ornament: 'teapot',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Chá de casa nova',
        'pt-PT': 'Festa de casa nova',
        es: 'Inauguración de casa',
        en: 'Housewarming',
        it: 'Inaugurazione della casa',
        fr: 'Pendaison de crémaillère',
      },
      names: ['Bia', 'Leo'],
      invitation: {
        'pt-BR': 'A casa está pronta para receber amigos. Venha conhecer o nosso cantinho',
        es: 'La casa está lista para recibir amigos. Ven a conocer nuestro rincón',
        en: 'Our home is ready for friends. Come and see our little corner of the world',
        it: 'La casa è pronta ad accogliere gli amici. Vieni a scoprire il nostro nido',
        fr: 'La maison est prête à accueillir les amis. Venez découvrir notre petit nid',
      },
      date: '2027-06-05',
      time: '16h',
      place: {
        'pt-BR': 'Nosso apartamento',
        'pt-PT': 'O nosso apartamento',
        es: 'Nuestro apartamento',
        en: 'Our apartment',
        it: 'Il nostro appartamento',
        fr: 'Notre appartement',
      },
      city: CITY,
    },
  },
  {
    id: 'cozinha-florida',
    name: 'Cozinha florida',
    title: { 'pt-BR': 'Cozinha florida', es: 'Cocina florida', en: 'Blooming kitchen', it: 'Cucina fiorita', fr: 'Cuisine fleurie' },
    category: 'cha-de-panela',
    styles: ['floral', 'romantico'],
    description: {
      'pt-BR': 'Lavanda em vinho e moldura em arco sobre papel creme.',
      es: 'Lavanda en burdeos y marco en arco sobre papel crema.',
      en: 'Wine lavender and an arched frame on cream paper.',
      it: 'Lavanda bordeaux e cornice ad arco su carta crema.',
      fr: 'Lavande bordeaux et cadre en arche sur papier crème.',
    },
    ornament: 'lavender',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Chá de panela',
        'pt-PT': 'Chá de cozinha',
        es: 'Despedida de soltera',
        en: 'Bridal shower',
        it: 'Festa della sposa',
        fr: 'Bridal shower',
      },
      names: ['Marina'],
      subtitle: {
        'pt-BR': 'vai casar!',
        es: '¡se casa!',
        en: 'is getting married!',
        it: 'si sposa!',
        fr: 'se marie !',
      },
      invitation: {
        'pt-BR': 'Panelas, receitas e muito carinho para a noiva mais querida',
        es: 'Ollas, recetas y mucho cariño para la novia más querida',
        en: 'Pots, recipes and lots of love for the dearest bride',
        it: 'Pentole, ricette e tanto affetto per la sposa più cara',
        fr: 'Casseroles, recettes et beaucoup de tendresse pour la plus chère des mariées',
      },
      date: '2027-08-14',
      time: '14h',
      place: {
        'pt-BR': 'Salão de Festas Jardim',
        es: 'Salón de Fiestas Jardín',
        en: 'Garden Party Hall',
        it: 'Sala Feste Giardino',
        fr: 'Salle des Fêtes du Jardin',
      },
      city: CITY,
    },
  },
  {
    id: 'jantar',
    name: 'Jantar',
    title: { 'pt-BR': 'Jantar', es: 'Cena', en: 'Dinner', it: 'Cena', fr: 'Dîner' },
    category: 'cha-de-panela',
    styles: ['luxuoso', 'classico'],
    description: {
      'pt-BR': 'Papel vinho, louros em creme e moldura dupla, para um chá-bar à noite.',
      es: 'Papel burdeos, laureles en crema y marco doble, para una fiesta de pareja por la noche.',
      en: "Wine paper, cream laurels and a double frame, for an evening couple's shower.",
      it: 'Carta bordeaux, alloro color crema e doppia cornice, per una festa di coppia serale.',
      fr: 'Papier bordeaux, lauriers crème et double cadre, pour une soirée des futurs mariés.',
    },
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Chá bar',
        es: 'Fiesta de pareja',
        en: "Couple's shower",
        it: 'Festa di coppia',
        fr: 'Soirée des futurs mariés',
      },
      names: ['Renata', 'Paulo'],
      invitation: {
        'pt-BR': 'Um jantar entre amigos para brindar a casa nova e o casamento que vem aí',
        'pt-PT': 'Um jantar entre amigos para brindar à casa nova e ao casamento que aí vem',
        es: 'Una cena entre amigos para brindar por la casa nueva y la boda que se viene',
        en: 'A dinner among friends to toast the new home and the wedding to come',
        it: 'Una cena tra amici per brindare alla casa nuova e al matrimonio in arrivo',
        fr: 'Un dîner entre amis pour trinquer à la nouvelle maison et au mariage à venir',
      },
      date: '2027-10-09',
      time: '20h',
      place: {
        'pt-BR': 'Adega Santa Clara',
        es: 'Bodega Santa Clara',
        en: 'Santa Clara Wine Cellar',
        it: 'Cantina Santa Clara',
        fr: 'Cave Santa Clara',
      },
      city: CITY,
    },
  },

  /* ---------- Formatura ---------- */
  {
    id: 'capelo',
    name: 'Capelo',
    title: { 'pt-BR': 'Capelo', es: 'Birrete', en: 'Mortarboard', it: 'Tocco', fr: 'Toque' },
    category: 'formatura',
    styles: ['classico', 'luxuoso'],
    description: {
      'pt-BR': 'Capelo com louros em creme sobre papel índigo e moldura dupla.',
      es: 'Birrete con laureles en crema sobre papel índigo y marco doble.',
      en: 'A graduation cap with cream laurels on indigo paper and a double frame.',
      it: 'Tocco con alloro color crema su carta indaco e doppia cornice.',
      fr: 'Toque de diplômé et lauriers crème sur papier indigo, double cadre.',
    },
    ornament: 'cap',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Colação de grau',
        'pt-PT': 'Cerimónia de graduação',
        es: 'Ceremonia de graduación',
        en: 'Graduation ceremony',
        it: 'Cerimonia di laurea',
        fr: 'Remise des diplômes',
      },
      names: ['Fernanda Lima'],
      subtitle: {
        'pt-BR': 'Medicina',
        en: 'Medicine',
        fr: 'Médecine',
      },
      invitation: {
        'pt-BR': 'Depois de anos de dedicação, convido você para celebrar a minha formatura',
        'pt-PT': 'Depois de anos de dedicação, convido-te para celebrar a conclusão do meu curso',
        es: 'Después de años de dedicación, te invito a celebrar mi graduación',
        en: 'After years of dedication, I invite you to celebrate my graduation',
        it: 'Dopo anni di impegno, ti invito a festeggiare la mia laurea',
        fr: "Après des années d'efforts, je t'invite à célébrer l'obtention de mon diplôme",
      },
      date: '2027-12-18',
      time: '19h',
      place: {
        'pt-BR': 'Teatro Municipal',
        en: 'Municipal Theater',
        it: 'Teatro Comunale',
        fr: 'Théâtre municipal',
      },
      city: CITY,
    },
  },
  {
    id: 'conquista',
    name: 'Conquista',
    title: { 'pt-BR': 'Conquista', es: 'Logro', en: 'Achievement', it: 'Traguardo', fr: 'Réussite' },
    category: 'formatura',
    styles: ['moderno', 'minimalista'],
    description: {
      'pt-BR': 'Capelo em índigo, cantoneiras geométricas e papel porcelana.',
      es: 'Birrete en índigo, esquineros geométricos y papel porcelana.',
      en: 'An indigo graduation cap, geometric corners and porcelain paper.',
      it: 'Tocco indaco, angoli geometrici e carta porcellana.',
      fr: 'Toque indigo, coins géométriques et papier porcelaine.',
    },
    ornament: 'cap',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Formatura',
        'pt-PT': 'Graduação',
        es: 'Graduación',
        en: 'Graduation',
        it: 'Laurea',
        fr: 'Remise de diplôme',
      },
      names: ['Rafael Souza'],
      subtitle: {
        'pt-BR': 'Engenharia',
        es: 'Ingeniería',
        en: 'Engineering',
        it: 'Ingegneria',
        fr: 'Ingénierie',
      },
      invitation: {
        'pt-BR': 'Missão cumprida! Venha comemorar essa conquista comigo',
        'pt-PT': 'Missão cumprida! Venha festejar esta conquista comigo',
        es: '¡Misión cumplida! Ven a celebrar este logro conmigo',
        en: 'Mission accomplished! Come celebrate this achievement with me',
        it: 'Missione compiuta! Vieni a festeggiare questo traguardo con me',
        fr: 'Mission accomplie ! Viens fêter cette réussite avec moi',
      },
      date: '2027-12-11',
      time: '21h',
      place: {
        'pt-BR': 'Espaço Horizonte',
        es: 'Espacio Horizonte',
        en: 'Horizon Hall',
        it: 'Spazio Orizzonte',
        fr: 'Espace Horizon',
      },
      city: CITY,
    },
  },
  {
    id: 'louros',
    name: 'Louros',
    title: { 'pt-BR': 'Louros', es: 'Laureles', en: 'Laurels', it: 'Allori', fr: 'Lauriers' },
    category: 'formatura',
    styles: ['classico', 'floral'],
    description: {
      'pt-BR': 'Coroa de louros em vinho sobre papel creme, com moldura fina.',
      es: 'Corona de laureles en burdeos sobre papel crema, con marco fino.',
      en: 'A wine laurel wreath on cream paper, with a fine frame.',
      it: "Corona d'alloro bordeaux su carta crema, con cornice sottile.",
      fr: 'Couronne de lauriers bordeaux sur papier crème, cadre fin.',
    },
    ornament: 'laurel',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Formatura',
        'pt-PT': 'Graduação',
        es: 'Graduación',
        en: 'Graduation',
        it: 'Laurea',
        fr: 'Remise de diplôme',
      },
      names: ['Camila Rocha'],
      subtitle: {
        'pt-BR': 'Direito',
        es: 'Derecho',
        en: 'Law',
        it: 'Giurisprudenza',
        fr: 'Droit',
      },
      invitation: {
        'pt-BR': 'Com gratidão a todos que caminharam comigo, convido para a minha formatura',
        'pt-PT': 'Com gratidão a todos os que caminharam comigo, convido-vos para a minha graduação',
        es: 'Con gratitud a todos los que caminaron conmigo, te invito a mi graduación',
        en: 'Grateful to everyone who walked beside me, I invite you to my graduation',
        it: 'Con gratitudine a tutti coloro che hanno camminato con me, vi invito alla mia laurea',
        fr: "Avec gratitude envers tous ceux qui m'ont accompagné, je vous invite à ma remise de diplôme",
      },
      date: '2027-07-31',
      time: '18h',
      place: {
        'pt-BR': 'Auditório Central',
        es: 'Auditorio Central',
        en: 'Central Auditorium',
        it: 'Auditorium Centrale',
        fr: 'Auditorium central',
      },
      city: CITY,
    },
  },
  {
    id: 'baile',
    name: 'Baile',
    title: { 'pt-BR': 'Baile', en: 'Ball', it: 'Ballo', fr: 'Bal' },
    category: 'formatura',
    styles: ['luxuoso', 'moderno'],
    description: {
      'pt-BR': 'Papel vinho com brilhos em creme, para o baile de formatura.',
      'pt-PT': 'Papel vinho com brilhos em creme, para o baile de finalistas.',
      es: 'Papel burdeos con destellos en crema, para el baile de graduación.',
      en: 'Wine paper with cream sparkles, for the graduation ball.',
      it: 'Carta bordeaux con scintille color crema, per il ballo di laurea.',
      fr: "Papier bordeaux aux éclats crème, pour le bal de fin d'études.",
    },
    ornament: 'sparkle',
    frame: 'none',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Baile de formatura',
        'pt-PT': 'Baile de finalistas',
        es: 'Baile de graduación',
        en: 'Graduation ball',
        it: 'Ballo di laurea',
        fr: "Bal de fin d'études",
      },
      names: [{
        'pt-BR': 'Turma 2027',
        'pt-PT': 'Curso de 2027',
        es: 'Promoción 2027',
        en: 'Class of 2027',
        it: 'Classe 2027',
        fr: 'Promotion 2027',
      }],
      subtitle: {
        'pt-BR': 'Arquitetura',
        es: 'Arquitectura',
        en: 'Architecture',
        it: 'Architettura',
        fr: 'Architecture',
      },
      invitation: {
        'pt-BR': 'A noite é nossa! Celebre com a turma o fim de um ciclo inesquecível',
        'pt-PT': 'A noite é nossa! Celebre com o curso o fim de um ciclo inesquecível',
        es: '¡La noche es nuestra! Celebra con la promoción el fin de un ciclo inolvidable',
        en: 'The night is ours! Celebrate the end of an unforgettable chapter with the class',
        it: 'La notte è nostra! Festeggia con il corso la fine di un capitolo indimenticabile',
        fr: "La nuit est à nous ! Célébrez avec la promo la fin d'un chapitre inoubliable",
      },
      date: '2027-12-04',
      time: '22h',
      place: {
        'pt-BR': 'Palácio dos Eventos',
        es: 'Palacio de Eventos',
        en: 'Palace of Events',
        it: 'Palazzo degli Eventi',
        fr: 'Palais des Événements',
      },
      city: CITY,
    },
  },

  /* ---------- Batizado ---------- */
  {
    id: 'pomba',
    name: 'Paz',
    title: { 'pt-BR': 'Paz', en: 'Peace', it: 'Pace', fr: 'Paix' },
    category: 'batizado',
    styles: ['classico', 'minimalista'],
    description: {
      'pt-BR': 'Raminho de oliveira com flores pequenas em índigo, papel porcelana e moldura fina.',
      es: 'Ramita de olivo con pequeñas flores en índigo, papel porcelana y marco fino.',
      en: 'A small olive sprig with tiny indigo flowers, porcelain paper and a fine frame.',
      it: "Rametto d'ulivo con piccoli fiori indaco, carta porcellana e cornice sottile.",
      fr: "Brin d'olivier aux petites fleurs indigo, papier porcelaine et cadre fin.",
    },
    ornament: 'olive',
    frame: 'line',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Meu batizado',
        'pt-PT': 'O meu batizado',
        es: 'Mi bautizo',
        en: 'My baptism',
        it: 'Il mio battesimo',
        fr: 'Mon baptême',
      },
      names: ['Lorenzo'],
      invitation: {
        'pt-BR': 'Com alegria e fé, convidamos você para o batizado do nosso filho',
        'pt-PT': 'Com alegria e fé, convidamo-vos para o batizado do nosso filho',
        es: 'Con alegría y fe, te invitamos al bautizo de nuestro hijo',
        en: "With joy and faith, we invite you to our son's baptism",
        it: 'Con gioia e fede, vi invitiamo al battesimo di nostro figlio',
        fr: 'Avec joie et foi, nous vous invitons au baptême de notre fils',
      },
      date: '2027-05-23',
      time: '10h',
      place: {
        'pt-BR': 'Paróquia São José',
        es: 'Parroquia San José',
        en: "St. Joseph's Parish",
        it: 'Parrocchia San Giuseppe',
        fr: 'Paroisse Saint-Joseph',
      },
      city: CITY,
    },
  },
  {
    id: 'bencao',
    name: 'Bênção',
    title: { 'pt-BR': 'Bênção', es: 'Bendición', en: 'Blessing', it: 'Benedizione', fr: 'Bénédiction' },
    category: 'batizado',
    styles: ['romantico', 'floral'],
    description: {
      'pt-BR': 'Lírios em vinho e moldura em arco sobre papel champanhe.',
      es: 'Lirios en burdeos y marco en arco sobre papel champán.',
      en: 'Wine lilies and an arched frame on champagne paper.',
      it: 'Gigli bordeaux e cornice ad arco su carta champagne.',
      fr: 'Lys bordeaux et cadre en arche sur papier champagne.',
    },
    ornament: 'lily',
    frame: 'arch',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Batizado',
        es: 'Bautizo',
        en: 'Baptism',
        it: 'Battesimo',
        fr: 'Baptême',
      },
      names: ['Maria Clara'],
      invitation: {
        'pt-BR': 'Venha celebrar conosco a bênção da nossa pequena',
        'pt-PT': 'Venha celebrar connosco a bênção da nossa pequenina',
        es: 'Ven a celebrar con nosotros la bendición de nuestra pequeña',
        en: "Come celebrate our little girl's blessing with us",
        it: 'Vieni a celebrare con noi la benedizione della nostra piccola',
        fr: 'Venez célébrer avec nous la bénédiction de notre petite',
      },
      date: '2027-08-29',
      time: '11h',
      place: {
        'pt-BR': 'Capela Nossa Senhora',
        es: 'Capilla Nuestra Señora',
        en: "Our Lady's Chapel",
        it: 'Cappella della Madonna',
        fr: 'Chapelle Notre-Dame',
      },
      city: CITY,
    },
  },
  {
    id: 'oliveira',
    name: 'Oliveira',
    title: { 'pt-BR': 'Oliveira', es: 'Olivo', en: 'Olive tree', it: 'Ulivo', fr: 'Olivier' },
    category: 'batizado',
    styles: ['floral', 'classico'],
    description: {
      'pt-BR': 'Ramo botânico em vinho sobre papel creme, sem moldura.',
      es: 'Rama botánica en burdeos sobre papel crema, sin marco.',
      en: 'A wine botanical sprig on cream paper, frameless.',
      it: 'Ramo botanico bordeaux su carta crema, senza cornice.',
      fr: 'Rameau botanique bordeaux sur papier crème, sans cadre.',
    },
    ornament: 'line',
    frame: 'none',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Batizado',
        es: 'Bautizo',
        en: 'Baptism',
        it: 'Battesimo',
        fr: 'Baptême',
      },
      names: ['Benício'],
      invitation: {
        'pt-BR': 'Família e padrinhos reunidos para um dia de fé e celebração',
        es: 'Familia y padrinos reunidos para un día de fe y celebración',
        en: 'Family and godparents gathered for a day of faith and celebration',
        it: 'Famiglia e padrini riuniti per un giorno di fede e di festa',
        fr: 'Famille, parrain et marraine réunis pour une journée de foi et de fête',
      },
      date: '2027-10-10',
      time: '9h30',
      place: {
        'pt-BR': 'Igreja Matriz',
        es: 'Iglesia Mayor',
        en: 'Parish Church',
        it: 'Chiesa Madre',
        fr: 'Église paroissiale',
      },
      city: CITY,
    },
  },
  {
    id: 'graca',
    name: 'Graça',
    title: { 'pt-BR': 'Graça', es: 'Gracia', en: 'Grace', it: 'Grazia', fr: 'Grâce' },
    category: 'batizado',
    styles: ['luxuoso', 'moderno'],
    description: {
      'pt-BR': 'Raminho de oliveira com flores em creme sobre fundo índigo, com moldura dupla.',
      es: 'Ramita de olivo con flores en crema sobre fondo índigo, con marco doble.',
      en: 'An olive sprig with cream flowers on an indigo background, with a double frame.',
      it: "Rametto d'ulivo con fiori color crema su fondo indaco, con doppia cornice.",
      fr: "Brin d'olivier aux fleurs crème sur fond indigo, double cadre.",
    },
    ornament: 'olive',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: {
        'pt-BR': 'Batizado',
        es: 'Bautizo',
        en: 'Baptism',
        it: 'Battesimo',
        fr: 'Baptême',
      },
      names: ['Antônio'],
      invitation: {
        'pt-BR': 'Um momento de graça que queremos dividir com quem amamos',
        'pt-PT': 'Um momento de graça que queremos partilhar com quem amamos',
        es: 'Un momento de gracia que queremos compartir con quienes amamos',
        en: 'A moment of grace we want to share with those we love',
        it: 'Un momento di grazia che vogliamo condividere con chi amiamo',
        fr: 'Un moment de grâce que nous voulons partager avec ceux que nous aimons',
      },
      date: '2027-11-21',
      time: '10h',
      place: {
        'pt-BR': 'Catedral da Sé',
        'pt-PT': 'Sé Catedral',
        es: 'Catedral Metropolitana',
        en: 'The Cathedral',
        it: 'Duomo',
        fr: 'Cathédrale',
      },
      city: CITY,
    },
  },

  /* ---------- Eventos especiais ---------- */
  {
    id: 'bodas',
    name: 'Bodas',
    title: { 'pt-BR': 'Bodas', en: 'Anniversary', it: 'Nozze', fr: 'Noces' },
    category: 'eventos-especiais',
    styles: ['classico', 'romantico'],
    description: {
      'pt-BR': 'Alianças em vinho, papel champanhe e moldura fina para renovar os votos.',
      es: 'Alianzas en burdeos, papel champán y marco fino para renovar los votos.',
      en: 'Wine rings, champagne paper and a fine frame to renew your vows.',
      it: 'Fedi bordeaux, carta champagne e cornice sottile per rinnovare le promesse.',
      fr: 'Alliances bordeaux, papier champagne et cadre fin pour renouveler vos vœux.',
    },
    ornament: 'rings',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: {
        'pt-BR': 'Bodas de prata',
        es: 'Bodas de plata',
        en: 'Silver anniversary',
        it: "Nozze d'argento",
        fr: "Noces d'argent",
      },
      names: ['Lúcia', 'Roberto'],
      subtitle: {
        'pt-BR': '25 anos juntos',
        es: '25 años juntos',
        en: '25 years together',
        it: '25 anni insieme',
        fr: '25 ans ensemble',
      },
      invitation: {
        'pt-BR': 'Vinte e cinco anos depois, queremos celebrar de novo ao lado de vocês',
        'pt-PT': 'Vinte e cinco anos depois, queremos celebrar de novo ao vosso lado',
        es: 'Veinticinco años después, queremos celebrar de nuevo a su lado',
        en: 'Twenty-five years later, we want to celebrate again with you by our side',
        it: 'Venticinque anni dopo, vogliamo festeggiare di nuovo accanto a voi',
        fr: 'Vingt-cinq ans plus tard, nous voulons célébrer à nouveau à vos côtés',
      },
      date: '2027-06-26',
      time: '19h',
      place: {
        'pt-BR': 'Salão Primavera',
        es: 'Salón Primavera',
        en: 'Spring Hall',
        it: 'Salone Primavera',
        fr: 'Salon Printemps',
      },
      city: CITY,
    },
  },
  {
    id: 'gala',
    name: 'Gala',
    title: { 'pt-BR': 'Gala' },
    category: 'eventos-especiais',
    styles: ['luxuoso', 'classico'],
    description: {
      'pt-BR': 'Fundo vinho, louros em creme e moldura dupla para jantares e premiações.',
      es: 'Fondo burdeos, laureles en crema y marco doble para cenas y premiaciones.',
      en: 'Wine background, cream laurels and a double frame for dinners and award nights.',
      it: 'Fondo bordeaux, alloro color crema e doppia cornice per cene e premiazioni.',
      fr: 'Fond bordeaux, lauriers crème et double cadre pour dîners et remises de prix.',
    },
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: {
        'pt-BR': 'Jantar de gala',
        es: 'Cena de gala',
        en: 'Gala dinner',
        it: 'Cena di gala',
        fr: 'Dîner de gala',
      },
      names: [{
        'pt-BR': 'Noite de celebração',
        es: 'Noche de celebración',
        en: 'An evening of celebration',
        it: 'Serata di festa',
        fr: 'Soirée de célébration',
      }],
      invitation: {
        'pt-BR': 'Temos a honra de convidar você para uma noite especial',
        'pt-PT': 'Temos a honra de o convidar para uma noite especial',
        es: 'Tenemos el honor de invitarte a una noche especial',
        en: 'We are honored to invite you to a special evening',
        it: "Abbiamo l'onore di invitarvi a una serata speciale",
        fr: "Nous avons l'honneur de vous convier à une soirée d'exception",
      },
      date: '2027-11-27',
      time: '20h30',
      place: {
        'pt-BR': 'Grand Salão',
        es: 'Gran Salón',
        en: 'Grand Hall',
        it: 'Gran Salone',
        fr: 'Grand Salon',
      },
      city: CITY,
    },
  },
  {
    id: 'lancamento',
    name: 'Lançamento',
    title: { 'pt-BR': 'Lançamento', es: 'Lanzamiento', en: 'Launch', it: 'Lancio', fr: 'Lancement' },
    category: 'eventos-especiais',
    styles: ['moderno', 'minimalista'],
    description: {
      'pt-BR': 'Brilho central em índigo e cantoneiras geométricas, para eventos corporativos.',
      es: 'Destello central en índigo y esquineros geométricos, para eventos corporativos.',
      en: 'A central indigo sparkle and geometric corners, for corporate events.',
      it: 'Scintilla centrale indaco e angoli geometrici, per eventi aziendali.',
      fr: "Éclat central indigo et coins géométriques, pour les événements d'entreprise.",
    },
    ornament: 'sparkle',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: {
        'pt-BR': 'Você é nosso convidado',
        'pt-PT': 'É nosso convidado',
        es: 'Eres nuestro invitado',
        en: "You're our guest",
        it: 'Sei nostro ospite',
        fr: 'Vous êtes notre invité',
      },
      names: [{
        'pt-BR': 'Lançamento',
        es: 'Lanzamiento',
        en: 'Launch',
        it: 'Lancio',
        fr: 'Lancement',
      }],
      subtitle: {
        'pt-BR': 'Coleção de verão',
        es: 'Colección de verano',
        en: 'Summer collection',
        it: 'Collezione estiva',
        fr: "Collection d'été",
      },
      invitation: {
        'pt-BR': 'Uma noite para conhecer as novidades em primeira mão',
        es: 'Una noche para conocer las novedades en primicia',
        en: "An evening to discover what's new, first-hand",
        it: 'Una serata per scoprire le novità in anteprima',
        fr: 'Une soirée pour découvrir les nouveautés en avant-première',
      },
      date: '2027-02-18',
      time: '19h',
      place: {
        'pt-BR': 'Galeria Centro',
        es: 'Galería Centro',
        en: 'Downtown Gallery',
        it: 'Galleria Centro',
        fr: 'Galerie Centre',
      },
      city: CITY,
    },
  },
  {
    id: 'reencontro',
    name: 'Reencontro',
    title: { 'pt-BR': 'Reencontro', es: 'Reencuentro', en: 'Reunion', it: 'Ritrovo', fr: 'Retrouvailles' },
    category: 'eventos-especiais',
    styles: ['floral', 'romantico'],
    description: {
      'pt-BR': 'Folhagens em vinho sobre papel creme, para encontros de família e amigos.',
      es: 'Follaje en burdeos sobre papel crema, para reuniones de familia y amigos.',
      en: 'Wine foliage on cream paper, for family and friends reunions.',
      it: 'Fogliame bordeaux su carta crema, per incontri di famiglia e amici.',
      fr: 'Feuillages bordeaux sur papier crème, pour les retrouvailles en famille et entre amis.',
    },
    ornament: 'leaves',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: {
        'pt-BR': 'Encontro de família',
        es: 'Reunión familiar',
        en: 'Family reunion',
        it: 'Riunione di famiglia',
        fr: 'Réunion de famille',
      },
      names: [{
        'pt-BR': 'Família Oliveira',
        es: 'Familia Oliveira',
        en: 'The Oliveira Family',
        it: 'Famiglia Oliveira',
        fr: 'Famille Oliveira',
      }],
      invitation: {
        'pt-BR': 'Uma tarde para reunir gerações, matar a saudade e criar novas memórias',
        'pt-PT': 'Uma tarde para reunir gerações, matar saudades e criar novas memórias',
        es: 'Una tarde para reunir generaciones, ponernos al día y crear nuevos recuerdos',
        en: 'An afternoon to bring generations together, catch up and make new memories',
        it: 'Un pomeriggio per riunire generazioni, ritrovarsi e creare nuovi ricordi',
        fr: 'Un après-midi pour réunir les générations, se retrouver et créer de nouveaux souvenirs',
      },
      date: '2027-07-17',
      time: '12h',
      place: {
        'pt-BR': 'Fazenda Boa Vista',
        'pt-PT': 'Herdade da Boa Vista',
        es: 'Hacienda Buena Vista',
        en: 'Boa Vista Farm',
        it: 'Tenuta Boa Vista',
        fr: 'Domaine de Boa Vista',
      },
      city: CITY,
    },
  },
]

/** destaques da página inicial: um de cada evento, começando pelo Laço de Cetim (só entram os prontos) */
export const showcaseTemplateIds = ['laco-cetim', 'nuvem', 'baloes', 'capelo', 'pomba']

/** qualquer modelo da lista, pronto ou não (convites antigos podem usar um que saiu do site) */
export const findTemplate = (id: string | undefined) => templates.find((t) => t.id === id)

/** modelos que podem ser escolhidos hoje */
export const readyTemplates = templates.filter((t) => t.ready)

/** modelos prontos de um evento; vazio = "em breve" */
export const templatesByCategory = (categoryId: string) => readyTemplates.filter((t) => t.category === categoryId)

/** modelo que ainda pode ser escolhido (pronto) */
export const findReadyTemplate = (id: string | undefined) => readyTemplates.find((t) => t.id === id)

export const showcaseTemplates = showcaseTemplateIds
  .map((id) => findTemplate(id))
  .filter((t): t is InviteTemplate => Boolean(t?.ready))

/** "Romântico · Floral" */
export const styleSummary = (t: InviteTemplate) => t.styles.map((s) => styleLabel(s)).join(' · ')

const cap = (s: string, lang: Lang) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1)

/** Data do exemplo no formato do convite, no idioma pedido: "11 · 09 · 2027" e "Sábado" */
export function formatSampleDate(iso: string, lang: Lang = getLang()) {
  const [y, m, d] = iso.split('-').map(Number)
  const day = new Date(Date.UTC(y, m - 1, d, 12))
  const date = new Intl.DateTimeFormat(lang, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
    .formatToParts(day)
    .filter((p) => p.type !== 'literal')
    .map((p) => p.value)
    .join(' · ')
  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(day)
  return { date, weekday: cap(weekday, lang) }
}

/** Horário do exemplo ("16h30") no costume de cada idioma: 16h30, 16:30, 4:30 PM */
export function formatSampleTime(time: string, lang: Lang = getLang()) {
  const m = /^(\d{1,2})h(\d{2})?$/.exec(time)
  if (!m || lang === 'pt-BR' || lang === 'pt-PT' || lang === 'fr') return time
  const at = new Date(Date.UTC(2000, 0, 1, Number(m[1]), Number(m[2] ?? 0)))
  return new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(at)
}

/** Nome do modelo no idioma pedido: "Lírio", "Lily", "Lys"... */
export const templateTitle = (t: InviteTemplate, lang: Lang = getLang()) => tx(t.title, lang) || t.name

/** Textos do exemplo já resolvidos no idioma pedido */
export function sampleIn(t: InviteTemplate, lang: Lang = getLang()) {
  const s = t.sample
  return {
    kicker: tx(s.kicker, lang),
    names: s.names.map((n) => tx(n, lang)),
    subtitle: tx(s.subtitle, lang),
    invitation: tx(s.invitation, lang),
    time: formatSampleTime(s.time, lang),
    place: tx(s.place, lang),
    city: tx(s.city, lang),
    ...formatSampleDate(s.date, lang),
  }
}
