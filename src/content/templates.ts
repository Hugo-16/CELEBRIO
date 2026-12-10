/**
 * Modelos de demonstração. São composições originais para mostrar
 * direções de estilo — ainda não são produtos à venda.
 * Os nomes do casal, datas e locais são dados de exemplo.
 */
export type Ornament = 'lily' | 'lavender' | 'leaves' | 'night' | 'line'

export type InviteTemplate = {
  id: string
  name: string
  style: string
  description: string
  ornament: Ornament
  theme: {
    paper: string
    ink: string
    accent: string
    soft: string
    /** fundo atrás do papel, no cartão da galeria */
    backdrop: string
  }
  sample: {
    couple: [string, string]
    invitation: string
    date: string
    weekday: string
    time: string
    place: string
    city: string
  }
}

export const templates: InviteTemplate[] = [
  {
    id: 'lirio-classico',
    name: 'Lírio',
    style: 'Clássico floral',
    description: 'Papel marfim, lírios em traço fino e tipografia de convite tradicional.',
    ornament: 'lily',
    theme: { paper: '#FFFDF8', ink: '#2E2A2B', accent: '#4B294F', soft: '#F3ECE2', backdrop: '#EFE6DA' },
    sample: {
      couple: ['Helena', 'Rafael'],
      invitation: 'Com a bênção de suas famílias, convidam para a celebração do seu casamento',
      date: '12 · 09 · 2026',
      weekday: 'Sábado',
      time: '16h30',
      place: 'Capela dos Jardins',
      city: 'Exemplo de local',
    },
  },
  {
    id: 'lavanda-romantico',
    name: 'Lavanda',
    style: 'Lavanda romântico',
    description: 'Ramos de lavanda, tons lilás suaves e uma moldura arredondada.',
    ornament: 'lavender',
    theme: { paper: '#FBF8FC', ink: '#3A2E3F', accent: '#6E4D7A', soft: '#ECE4F3', backdrop: '#E3D9EE' },
    sample: {
      couple: ['Clara', 'Tomás'],
      invitation: 'Temos a alegria de convidar você para celebrar o nosso amor',
      date: '24 · 10 · 2026',
      weekday: 'Sábado',
      time: '17h',
      place: 'Quinta das Flores',
      city: 'Exemplo de local',
    },
  },
  {
    id: 'botanico',
    name: 'Jardim',
    style: 'Botânico',
    description: 'Folhagens verdes desenhadas à mão, fundo pistache e muito respiro.',
    ornament: 'leaves',
    theme: { paper: '#FAFBF5', ink: '#24302A', accent: '#4F6B4A', soft: '#E4EDD8', backdrop: '#D6E3C6' },
    sample: {
      couple: ['Lívia', 'Bruno'],
      invitation: 'Entre árvores e flores, vamos dizer sim. Venha celebrar com a gente',
      date: '07 · 11 · 2026',
      weekday: 'Sábado',
      time: '15h',
      place: 'Jardim Botânico',
      city: 'Exemplo de local',
    },
  },
  {
    id: 'noturno',
    name: 'Sereno',
    style: 'Cerimônia noturna',
    description: 'Fundo ameixa profundo, detalhes em amarelo suave e um céu de estrelas discreto.',
    ornament: 'night',
    theme: { paper: '#3A2340', ink: '#F6F0E8', accent: '#E5CF82', soft: '#4B294F', backdrop: '#2A1A2E' },
    sample: {
      couple: ['Marina', 'Pedro'],
      invitation: 'Sob as estrelas, celebraremos o começo da nossa história',
      date: '05 · 12 · 2026',
      weekday: 'Sábado',
      time: '20h',
      place: 'Terraço do Vale',
      city: 'Exemplo de local',
    },
  },
  {
    id: 'minimalista',
    name: 'Linha',
    style: 'Minimalista',
    description: 'Composição limpa, uma única linha botânica e serifas elegantes.',
    ornament: 'line',
    theme: { paper: '#FFFFFF', ink: '#26262A', accent: '#6E8B68', soft: '#F4F1EC', backdrop: '#ECE8E1' },
    sample: {
      couple: ['Beatriz', 'Caio'],
      invitation: 'Convidamos você para o nosso casamento',
      date: '16 · 01 · 2027',
      weekday: 'Sábado',
      time: '11h',
      place: 'Casa Aurora',
      city: 'Exemplo de local',
    },
  },
]
