/**
 * Catálogo de modelos de convite, organizado por categoria de evento.
 *
 * São composições originais de demonstração: mostram direções de estilo e
 * ainda não são produtos à venda. Nomes, datas e locais são dados de exemplo.
 *
 * Para cadastrar um novo modelo, acrescente um objeto à lista `templates`
 * com o `category` de uma categoria de content/events.ts. Ele aparece
 * automaticamente na etapa "Escolha o modelo", nos filtros e na página de
 * detalhes (#/convites/<categoria>/<id>).
 */
import { styleLabel, type InviteStyle } from './events'
import type { Motif } from './motifs'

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
  kicker: string
  /** um nome (aniversariante, bebê) ou dois (casal) */
  names: string[]
  /** linha de destaque abaixo dos nomes: "15 anos" */
  subtitle?: string
  invitation: string
  /** data no formato AAAA-MM-DD; o dia da semana é calculado */
  date: string
  time: string
  place: string
  city: string
}

export type InviteTemplate = {
  id: string
  name: string
  /** id da categoria em content/events.ts */
  category: string
  /** o primeiro estilo é o principal */
  styles: InviteStyle[]
  description: string
  ornament: Motif
  frame: Frame
  theme: ThemeName
  sample: InviteSample
}

const CITY = 'Exemplo de local'

export const templates: InviteTemplate[] = [
  /* ---------- Casamento ---------- */
  {
    id: 'lirio',
    name: 'Lírio',
    category: 'casamento',
    styles: ['classico', 'floral'],
    description: 'Papel creme, lírios em traço fino e tipografia de convite tradicional em vinho.',
    ornament: 'lily',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Helena', 'Rafael'],
      invitation: 'Com a bênção de suas famílias, convidam para a celebração do seu casamento',
      date: '2027-09-11',
      time: '16h30',
      place: 'Capela dos Jardins',
      city: CITY,
    },
  },
  {
    id: 'lavanda',
    name: 'Lavanda',
    category: 'casamento',
    styles: ['romantico', 'floral'],
    description: 'Ramos de lavanda, moldura em arco e detalhes em vinho sobre papel champanhe.',
    ornament: 'lavender',
    frame: 'arch',
    theme: 'champanhe',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Clara', 'Tomás'],
      invitation: 'Temos a alegria de convidar você para celebrar o nosso amor',
      date: '2027-10-23',
      time: '17h',
      place: 'Quinta das Flores',
      city: CITY,
    },
  },
  {
    id: 'jardim',
    name: 'Jardim',
    category: 'casamento',
    styles: ['floral', 'minimalista'],
    description: 'Folhagens desenhadas à mão em azul índigo, papel porcelana e muito respiro.',
    ornament: 'leaves',
    frame: 'line',
    theme: 'porcelana',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Lívia', 'Bruno'],
      invitation: 'Entre árvores e flores, vamos dizer sim. Venha celebrar com a gente',
      date: '2027-11-06',
      time: '15h',
      place: 'Jardim Botânico',
      city: CITY,
    },
  },
  {
    id: 'sereno',
    name: 'Sereno',
    category: 'casamento',
    styles: ['luxuoso', 'moderno'],
    description: 'Fundo azul índigo profundo, lua crescente e um céu de estrelas em creme.',
    ornament: 'night',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Marina', 'Pedro'],
      invitation: 'Sob as estrelas, celebraremos o começo da nossa história',
      date: '2027-12-04',
      time: '20h',
      place: 'Terraço do Vale',
      city: CITY,
    },
  },
  {
    id: 'linha',
    name: 'Linha',
    category: 'casamento',
    styles: ['minimalista', 'moderno'],
    description: 'Composição limpa, uma única linha botânica e serifas elegantes.',
    ornament: 'line',
    frame: 'none',
    theme: 'porcelana',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Beatriz', 'Caio'],
      invitation: 'Convidamos você para o nosso casamento',
      date: '2028-01-15',
      time: '11h',
      place: 'Casa Aurora',
      city: CITY,
    },
  },
  {
    id: 'aliancas',
    name: 'Alianças',
    category: 'casamento',
    styles: ['luxuoso', 'classico'],
    description: 'Papel vinho, alianças entrelaçadas e letras em creme, com moldura dupla.',
    ornament: 'rings',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: 'Nosso casamento',
      names: ['Isadora', 'Gabriel'],
      invitation: 'Unidos pelo amor, convidam para a cerimônia e a recepção',
      date: '2027-08-21',
      time: '18h',
      place: 'Salão Imperial',
      city: CITY,
    },
  },

  /* ---------- Noivado ---------- */
  {
    id: 'pedido',
    name: 'Pedido',
    category: 'noivado',
    styles: ['romantico', 'classico'],
    description: 'Anel solitário em traço fino sobre papel champanhe, com textos em vinho.',
    ornament: 'diamond',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: 'Noivamos!',
      names: ['Laura', 'Diego'],
      invitation: 'Ele pediu, ela disse sim. Venha brindar com a gente esse novo capítulo',
      date: '2027-05-15',
      time: '19h',
      place: 'Varanda da Serra',
      city: CITY,
    },
  },
  {
    id: 'brinde',
    name: 'Brinde',
    category: 'noivado',
    styles: ['moderno', 'minimalista'],
    description: 'Cantoneiras geométricas, muito espaço em branco e acentos em azul índigo.',
    ornament: 'sparkle',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Festa de noivado',
      names: ['Ana', 'Lucas'],
      invitation: 'Um jantar entre amigos para celebrar o nosso noivado',
      date: '2027-06-12',
      time: '20h',
      place: 'Restaurante Alameda',
      city: CITY,
    },
  },
  {
    id: 'promessa',
    name: 'Promessa',
    category: 'noivado',
    styles: ['floral', 'romantico'],
    description: 'Lírios delicados em vinho e moldura em arco, para um anúncio cheio de carinho.',
    ornament: 'lily',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: 'Noivado',
      names: ['Júlia', 'Mateus'],
      invitation: 'Com alegria, convidamos você para celebrar o nosso noivado',
      date: '2027-04-24',
      time: '17h',
      place: 'Casa de Campo',
      city: CITY,
    },
  },
  {
    id: 'solitario',
    name: 'Solitário',
    category: 'noivado',
    styles: ['luxuoso', 'moderno'],
    description: 'Fundo índigo, anel em creme e moldura dupla para uma noite especial.',
    ornament: 'diamond',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: 'Noite de noivado',
      names: ['Valentina', 'Enzo'],
      invitation: 'Venha celebrar conosco a promessa de uma vida a dois',
      date: '2027-07-10',
      time: '21h',
      place: 'Rooftop Aurora',
      city: CITY,
    },
  },

  /* ---------- Aniversário ---------- */
  {
    id: 'baloes',
    name: 'Balões',
    category: 'aniversario',
    styles: ['moderno', 'minimalista'],
    description: 'Balões em traço fino e cantoneiras geométricas em azul índigo.',
    ornament: 'balloons',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Vem comemorar',
      names: ['Sofia'],
      subtitle: '30 anos',
      invitation: 'Mais um ano de vida, de amigos e de histórias. Vem celebrar comigo',
      date: '2027-03-20',
      time: '20h',
      place: 'Bistrô Central',
      city: CITY,
    },
  },
  {
    id: 'debutante',
    name: 'Debutante',
    category: 'aniversario',
    styles: ['luxuoso', 'classico'],
    description: 'Papel vinho, moldura dupla e louros em creme para uma festa de 15 anos.',
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: 'Meus 15 anos',
      names: ['Manuela'],
      subtitle: 'Quinze anos',
      invitation: 'Com muita alegria, convido você para a noite dos meus quinze anos',
      date: '2027-08-07',
      time: '21h',
      place: 'Espaço Cristal',
      city: CITY,
    },
  },
  {
    id: 'florescer',
    name: 'Florescer',
    category: 'aniversario',
    styles: ['floral', 'romantico'],
    description: 'Ramos de lavanda e moldura em arco sobre papel creme.',
    ornament: 'lavender',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: 'Aniversário',
      names: ['Cecília'],
      subtitle: '60 anos',
      invitation: 'Família e amigos queridos, venham celebrar comigo seis décadas de vida',
      date: '2027-05-29',
      time: '13h',
      place: 'Sítio das Palmeiras',
      city: CITY,
    },
  },
  {
    id: 'confete',
    name: 'Confete',
    category: 'aniversario',
    styles: ['moderno', 'luxuoso'],
    description: 'Fundo índigo com brilhos em creme, para festas à noite.',
    ornament: 'sparkle',
    frame: 'none',
    theme: 'indigo',
    sample: {
      kicker: 'Festa de aniversário',
      names: ['Miguel'],
      subtitle: '40 anos',
      invitation: 'Separe a roupa de festa: vamos comemorar até tarde',
      date: '2027-10-16',
      time: '22h',
      place: 'Clube Estação',
      city: CITY,
    },
  },

  /* ---------- Chá de bebê ---------- */
  {
    id: 'mobile',
    name: 'Móbile',
    category: 'cha-de-bebe',
    styles: ['romantico', 'minimalista'],
    description: 'Móbile de berço com lua, estrela e nuvem, em índigo sobre papel porcelana.',
    ornament: 'mobile',
    frame: 'arch',
    theme: 'porcelana',
    sample: {
      kicker: 'Chá de bebê',
      names: ['Theo'],
      subtitle: 'está chegando',
      invitation: 'Com muito amor, esperamos você para celebrar a chegada do nosso pequeno',
      date: '2027-04-10',
      time: '15h',
      place: 'Casa da Vovó',
      city: CITY,
    },
  },
  {
    id: 'ninho',
    name: 'Ninho',
    category: 'cha-de-bebe',
    styles: ['floral', 'classico'],
    description: 'Folhagens em vinho e moldura fina sobre papel creme.',
    ornament: 'leaves',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: 'Chá de bebê',
      names: ['Alice'],
      subtitle: 'vem aí',
      invitation: 'Preparamos uma tarde especial para esperar a Alice ao lado de quem amamos',
      date: '2027-06-19',
      time: '16h',
      place: 'Jardim da Família',
      city: CITY,
    },
  },
  {
    id: 'sonho',
    name: 'Sonho',
    category: 'cha-de-bebe',
    styles: ['moderno', 'luxuoso'],
    description: 'Noite índigo com lua e estrelas, para um chá delicado ao entardecer.',
    ornament: 'night',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: 'Chá de bebê',
      names: ['Davi'],
      subtitle: 'um sonho a caminho',
      invitation: 'Venha celebrar com a gente a espera mais doce das nossas vidas',
      date: '2027-09-25',
      time: '17h',
      place: 'Varanda do Lago',
      city: CITY,
    },
  },
  {
    id: 'nuvem',
    name: 'Nuvem',
    category: 'cha-de-bebe',
    styles: ['minimalista', 'romantico'],
    description: 'Móbile em vinho sobre papel champanhe, sem moldura, leve e acolhedor.',
    ornament: 'mobile',
    frame: 'none',
    theme: 'champanhe',
    sample: {
      kicker: 'Chá de bebê',
      names: ['Helena'],
      subtitle: 'logo, logo',
      invitation: 'Fraldas, abraços e muito carinho: venha participar desse momento',
      date: '2027-11-13',
      time: '14h',
      place: 'Salão do Condomínio',
      city: CITY,
    },
  },

  /* ---------- Chá revelação ---------- */
  {
    id: 'segredo',
    name: 'Segredo',
    category: 'cha-revelacao',
    styles: ['moderno', 'minimalista'],
    description: 'Caixa-surpresa em traço fino e cantoneiras geométricas em índigo.',
    ornament: 'reveal',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Chá revelação',
      names: ['Menino ou menina?'],
      invitation: 'O segredo está guardado. Venha descobrir com a gente!',
      date: '2027-03-13',
      time: '16h',
      place: 'Casa dos Pais',
      city: CITY,
    },
  },
  {
    id: 'surpresa',
    name: 'Surpresa',
    category: 'cha-revelacao',
    styles: ['romantico', 'classico'],
    description: 'Papel champanhe, laço e estrelas em vinho, com moldura fina.',
    ornament: 'reveal',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: 'Chá revelação',
      names: ['Ele ou ela?'],
      invitation: 'Contagem regressiva para o momento mais esperado. Vem torcer com a gente',
      date: '2027-05-08',
      time: '15h',
      place: 'Quintal da Família',
      city: CITY,
    },
  },
  {
    id: 'constelacao',
    name: 'Constelação',
    category: 'cha-revelacao',
    styles: ['luxuoso', 'moderno'],
    description: 'Céu vinho estrelado e moldura dupla, para uma revelação ao anoitecer.',
    ornament: 'night',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: 'Chá revelação',
      names: ['O grande segredo'],
      invitation: 'Sob as estrelas, vamos descobrir quem está chegando',
      date: '2027-07-24',
      time: '19h',
      place: 'Terraço das Luzes',
      city: CITY,
    },
  },
  {
    id: 'botao',
    name: 'Botão',
    category: 'cha-revelacao',
    styles: ['floral', 'romantico'],
    description: 'Lírios em botão e moldura em arco sobre papel creme.',
    ornament: 'lily',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: 'Chá revelação',
      names: ['Florzinha ou florzinho?'],
      invitation: 'Uma tarde de carinho para revelar a novidade mais linda do ano',
      date: '2027-09-11',
      time: '16h',
      place: 'Jardim das Hortênsias',
      city: CITY,
    },
  },

  /* ---------- Chá de panela ---------- */
  {
    id: 'bule',
    name: 'Bule',
    category: 'cha-de-panela',
    styles: ['romantico', 'classico'],
    description: 'Bule com coração em traço fino, papel champanhe e detalhes em vinho.',
    ornament: 'teapot',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: 'Chá de panela',
      names: ['Carol'],
      subtitle: 'casa nova à vista',
      invitation: 'Vamos montar juntas a cozinha dos sonhos? Venha para uma tarde de chá e risadas',
      date: '2027-04-17',
      time: '15h',
      place: 'Casa da Madrinha',
      city: CITY,
    },
  },
  {
    id: 'casa-nova',
    name: 'Casa nova',
    category: 'cha-de-panela',
    styles: ['minimalista', 'moderno'],
    description: 'Bule em índigo, cantoneiras geométricas e papel porcelana.',
    ornament: 'teapot',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Chá de casa nova',
      names: ['Bia', 'Leo'],
      invitation: 'A casa está pronta para receber amigos. Venha conhecer o nosso cantinho',
      date: '2027-06-05',
      time: '16h',
      place: 'Nosso apartamento',
      city: CITY,
    },
  },
  {
    id: 'cozinha-florida',
    name: 'Cozinha florida',
    category: 'cha-de-panela',
    styles: ['floral', 'romantico'],
    description: 'Lavanda em vinho e moldura em arco sobre papel creme.',
    ornament: 'lavender',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: 'Chá de panela',
      names: ['Marina'],
      subtitle: 'vai casar!',
      invitation: 'Panelas, receitas e muito carinho para a noiva mais querida',
      date: '2027-08-14',
      time: '14h',
      place: 'Salão de Festas Jardim',
      city: CITY,
    },
  },
  {
    id: 'jantar',
    name: 'Jantar',
    category: 'cha-de-panela',
    styles: ['luxuoso', 'classico'],
    description: 'Papel vinho, louros em creme e moldura dupla, para um chá-bar à noite.',
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: 'Chá bar',
      names: ['Renata', 'Paulo'],
      invitation: 'Um jantar entre amigos para brindar a casa nova e o casamento que vem aí',
      date: '2027-10-09',
      time: '20h',
      place: 'Adega Santa Clara',
      city: CITY,
    },
  },

  /* ---------- Formatura ---------- */
  {
    id: 'capelo',
    name: 'Capelo',
    category: 'formatura',
    styles: ['classico', 'luxuoso'],
    description: 'Capelo com louros em creme sobre papel índigo e moldura dupla.',
    ornament: 'cap',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: 'Colação de grau',
      names: ['Fernanda Lima'],
      subtitle: 'Medicina',
      invitation: 'Depois de anos de dedicação, convido você para celebrar a minha formatura',
      date: '2027-12-18',
      time: '19h',
      place: 'Teatro Municipal',
      city: CITY,
    },
  },
  {
    id: 'conquista',
    name: 'Conquista',
    category: 'formatura',
    styles: ['moderno', 'minimalista'],
    description: 'Capelo em índigo, cantoneiras geométricas e papel porcelana.',
    ornament: 'cap',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Formatura',
      names: ['Rafael Souza'],
      subtitle: 'Engenharia',
      invitation: 'Missão cumprida! Venha comemorar essa conquista comigo',
      date: '2027-12-11',
      time: '21h',
      place: 'Espaço Horizonte',
      city: CITY,
    },
  },
  {
    id: 'louros',
    name: 'Louros',
    category: 'formatura',
    styles: ['classico', 'floral'],
    description: 'Coroa de louros em vinho sobre papel creme, com moldura fina.',
    ornament: 'laurel',
    frame: 'line',
    theme: 'creme',
    sample: {
      kicker: 'Formatura',
      names: ['Camila Rocha'],
      subtitle: 'Direito',
      invitation: 'Com gratidão a todos que caminharam comigo, convido para a minha formatura',
      date: '2027-07-31',
      time: '18h',
      place: 'Auditório Central',
      city: CITY,
    },
  },
  {
    id: 'baile',
    name: 'Baile',
    category: 'formatura',
    styles: ['luxuoso', 'moderno'],
    description: 'Papel vinho com brilhos em creme, para o baile de formatura.',
    ornament: 'sparkle',
    frame: 'none',
    theme: 'vinho',
    sample: {
      kicker: 'Baile de formatura',
      names: ['Turma 2027'],
      subtitle: 'Arquitetura',
      invitation: 'A noite é nossa! Celebre com a turma o fim de um ciclo inesquecível',
      date: '2027-12-04',
      time: '22h',
      place: 'Palácio dos Eventos',
      city: CITY,
    },
  },

  /* ---------- Batizado ---------- */
  {
    id: 'pomba',
    name: 'Paz',
    category: 'batizado',
    styles: ['classico', 'minimalista'],
    description: 'Raminho de oliveira com flores pequenas em índigo, papel porcelana e moldura fina.',
    ornament: 'olive',
    frame: 'line',
    theme: 'porcelana',
    sample: {
      kicker: 'Meu batizado',
      names: ['Lorenzo'],
      invitation: 'Com alegria e fé, convidamos você para o batizado do nosso filho',
      date: '2027-05-23',
      time: '10h',
      place: 'Paróquia São José',
      city: CITY,
    },
  },
  {
    id: 'bencao',
    name: 'Bênção',
    category: 'batizado',
    styles: ['romantico', 'floral'],
    description: 'Lírios em vinho e moldura em arco sobre papel champanhe.',
    ornament: 'lily',
    frame: 'arch',
    theme: 'champanhe',
    sample: {
      kicker: 'Batizado',
      names: ['Maria Clara'],
      invitation: 'Venha celebrar conosco a bênção da nossa pequena',
      date: '2027-08-29',
      time: '11h',
      place: 'Capela Nossa Senhora',
      city: CITY,
    },
  },
  {
    id: 'oliveira',
    name: 'Oliveira',
    category: 'batizado',
    styles: ['floral', 'classico'],
    description: 'Ramo botânico em vinho sobre papel creme, sem moldura.',
    ornament: 'line',
    frame: 'none',
    theme: 'creme',
    sample: {
      kicker: 'Batizado',
      names: ['Benício'],
      invitation: 'Família e padrinhos reunidos para um dia de fé e celebração',
      date: '2027-10-10',
      time: '9h30',
      place: 'Igreja Matriz',
      city: CITY,
    },
  },
  {
    id: 'graca',
    name: 'Graça',
    category: 'batizado',
    styles: ['luxuoso', 'moderno'],
    description: 'Raminho de oliveira com flores em creme sobre fundo índigo, com moldura dupla.',
    ornament: 'olive',
    frame: 'double',
    theme: 'indigo',
    sample: {
      kicker: 'Batizado',
      names: ['Antônio'],
      invitation: 'Um momento de graça que queremos dividir com quem amamos',
      date: '2027-11-21',
      time: '10h',
      place: 'Catedral da Sé',
      city: CITY,
    },
  },

  /* ---------- Eventos especiais ---------- */
  {
    id: 'bodas',
    name: 'Bodas',
    category: 'eventos-especiais',
    styles: ['classico', 'romantico'],
    description: 'Alianças em vinho, papel champanhe e moldura fina para renovar os votos.',
    ornament: 'rings',
    frame: 'line',
    theme: 'champanhe',
    sample: {
      kicker: 'Bodas de prata',
      names: ['Lúcia', 'Roberto'],
      subtitle: '25 anos juntos',
      invitation: 'Vinte e cinco anos depois, queremos celebrar de novo ao lado de vocês',
      date: '2027-06-26',
      time: '19h',
      place: 'Salão Primavera',
      city: CITY,
    },
  },
  {
    id: 'gala',
    name: 'Gala',
    category: 'eventos-especiais',
    styles: ['luxuoso', 'classico'],
    description: 'Fundo vinho, louros em creme e moldura dupla para jantares e premiações.',
    ornament: 'laurel',
    frame: 'double',
    theme: 'vinho',
    sample: {
      kicker: 'Jantar de gala',
      names: ['Noite de celebração'],
      invitation: 'Temos a honra de convidar você para uma noite especial',
      date: '2027-11-27',
      time: '20h30',
      place: 'Grand Salão',
      city: CITY,
    },
  },
  {
    id: 'lancamento',
    name: 'Lançamento',
    category: 'eventos-especiais',
    styles: ['moderno', 'minimalista'],
    description: 'Brilho central em índigo e cantoneiras geométricas, para eventos corporativos.',
    ornament: 'sparkle',
    frame: 'corners',
    theme: 'porcelana',
    sample: {
      kicker: 'Você é nosso convidado',
      names: ['Lançamento'],
      subtitle: 'Coleção de verão',
      invitation: 'Uma noite para conhecer as novidades em primeira mão',
      date: '2027-02-18',
      time: '19h',
      place: 'Galeria Centro',
      city: CITY,
    },
  },
  {
    id: 'reencontro',
    name: 'Reencontro',
    category: 'eventos-especiais',
    styles: ['floral', 'romantico'],
    description: 'Folhagens em vinho sobre papel creme, para encontros de família e amigos.',
    ornament: 'leaves',
    frame: 'arch',
    theme: 'creme',
    sample: {
      kicker: 'Encontro de família',
      names: ['Família Oliveira'],
      invitation: 'Uma tarde para reunir gerações, matar a saudade e criar novas memórias',
      date: '2027-07-17',
      time: '12h',
      place: 'Fazenda Boa Vista',
      city: CITY,
    },
  },
]

/** Modelos exibidos na vitrine da página inicial: um de cada tipo de celebração */
export const showcaseTemplateIds = ['lirio', 'nuvem', 'baloes', 'capelo', 'pomba']

export const findTemplate = (id: string | undefined) => templates.find((t) => t.id === id)

export const templatesByCategory = (categoryId: string) => templates.filter((t) => t.category === categoryId)

export const showcaseTemplates = showcaseTemplateIds
  .map((id) => findTemplate(id))
  .filter((t): t is InviteTemplate => Boolean(t))

/** "Romântico · Floral" */
export const styleSummary = (t: InviteTemplate) => t.styles.map(styleLabel).join(' · ')

const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

/** Data do exemplo no formato do convite: "11 · 09 · 2027" e "Sábado" */
export function formatSampleDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const weekday = weekdays[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return { date: `${String(d).padStart(2, '0')} · ${String(m).padStart(2, '0')} · ${y}`, weekday }
}
