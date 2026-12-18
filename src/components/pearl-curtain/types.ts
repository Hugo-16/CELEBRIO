/**
 * Parâmetros da cortina de pérolas. Tudo em pixels CSS e segundos.
 * Os valores "auto" são resolvidos pelo motor conforme a tela e o aparelho.
 */
export interface PearlCurtainParams {
  /** Total de fios (somando as duas camadas). 'auto' = conforme a largura da tela e o aparelho. */
  strandCount: number | 'auto'
  /** Pérolas em cada fio. 'auto' = o suficiente para cobrir a altura da tela. */
  pearlsPerStrand: number | 'auto'
  /** Diâmetro médio da pérola, em px CSS. 'auto' = 9 no celular, até 12 no computador. */
  pearlSize: number | 'auto'
  /** Variação natural de tamanho (0 = todas iguais, 0.2 = ±20%). */
  sizeVariation: number
  /** Distância entre pérolas vizinhas, em diâmetros (1 = encostadas). */
  pearlSpacing: number
  /** Cores-base das pérolas (marfim, branco perolado, champanhe...). */
  palette: string[]
  /** Intensidade do brilho de madrepérola (0 a 1). */
  iridescence: number
  /** Gravidade, em px/s². */
  gravity: number
  /** Amortecimento: fração da velocidade perdida a cada 1/60 s (0 a 0,2). */
  damping: number
  /** Força com que o dedo/mouse empurra os fios (0 a 2). */
  interactionStrength: number
  /** Raio de alcance do dedo/mouse, em px CSS. */
  interactionRadius: number
  /** Duração total da abertura, em segundos. */
  openDuration: number
  /** Brisa suave em repouso (0 = parada, 1 = bem perceptível). */
  breeze: number
  /** Duas camadas de fios (dá profundidade) ou uma. */
  layers: 1 | 2
  /** Opacidade do fio de sustentação (0 a 1). */
  threadOpacity: number
}

export const DEFAULT_PALETTE = ['#f6efe2', '#fbf8f3', '#ecdcc1', '#f3e6d6']

export const DEFAULT_PARAMS: PearlCurtainParams = {
  strandCount: 'auto',
  pearlsPerStrand: 'auto',
  pearlSize: 'auto',
  sizeVariation: 0.14,
  pearlSpacing: 1.32,
  palette: DEFAULT_PALETTE,
  iridescence: 0.55,
  gravity: 2400,
  damping: 0.022,
  interactionStrength: 1,
  interactionRadius: 34,
  openDuration: 3.2,
  breeze: 0.35,
  layers: 2,
  threadOpacity: 0.35,
}

/** Parâmetros que exigem reconstruir os fios (os demais valem na hora). */
export const STRUCTURAL_KEYS: (keyof PearlCurtainParams)[] = [
  'strandCount',
  'pearlsPerStrand',
  'pearlSize',
  'sizeVariation',
  'pearlSpacing',
  'palette',
  'iridescence',
  'layers',
]

export interface PearlCurtainStats {
  fps: number
  /** Tempo médio gasto por quadro (física + desenho), em ms. */
  workMs: number
  strands: number
  pearls: number
  dpr: number
  /** 0 = qualidade máxima; sobe quando o aparelho não aguenta. */
  qualityLevel: number
  pearlSize: number
}
