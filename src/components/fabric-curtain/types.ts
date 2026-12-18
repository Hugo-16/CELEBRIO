/** Tecidos disponíveis (por enquanto só o veludo tem fotos). */
export type FabricKind = 'veludo'
/** Acessório que prende a cortina aberta na lateral. */
export type TiebackKind = 'borla' | 'laco' | 'nenhum'
export type RodKind = 'dourado' | 'nenhum'

/**
 * Parâmetros da cortina de tecido. Tudo em pixels CSS e segundos.
 */
export interface FabricCurtainParams {
  fabric: FabricKind
  tieback: TiebackKind
  rod: RodKind
  /** Cor do tecido (#rrggbb) ou 'original' (a cor da foto). Luz, sombra e textura continuam. */
  color: string
  /** Dobras em cada metade da cortina. */
  folds: number
  /** Profundidade das dobras (0 = liso, 1,5 = bem marcadas). */
  foldDepth: number
  /** Brilho do tecido nas dobras (o "aveludado"). */
  sheen: number
  /** Luz geral (0,5 a 1,5). */
  lighting: number
  /** Brisa em repouso (0 = parada). */
  breeze: number
  /** Gravidade, em px/s². */
  gravity: number
  /** Amortecimento: fração da velocidade perdida a cada 1/60 s. */
  damping: number
  /** Raio de alcance do dedo/mouse, em px CSS. */
  interactionRadius: number
  /** Força do toque (0 a 2). */
  interactionStrength: number
  /** Altura da abraçadeira (0 = no varão, 1 = no chão). */
  tieHeight: number
  /** Duração total da abertura, em segundos. */
  openDuration: number
}

export const DEFAULT_FABRIC_PARAMS: FabricCurtainParams = {
  fabric: 'veludo',
  tieback: 'borla',
  rod: 'dourado',
  color: 'original',
  folds: 9,
  foldDepth: 0.85,
  sheen: 0.7,
  lighting: 1,
  breeze: 0.3,
  gravity: 1800,
  damping: 0.04,
  interactionRadius: 70,
  interactionStrength: 1,
  tieHeight: 0.58,
  openDuration: 4.2,
}

/** Parâmetros que exigem remontar a cortina (os demais valem na hora). */
export const FABRIC_STRUCTURAL_KEYS: (keyof FabricCurtainParams)[] = ['fabric', 'tieback', 'rod']

export interface FabricCurtainStats {
  fps: number
  /** Tempo médio gasto por quadro (física + desenho), em ms. */
  workMs: number
  /** Pontos da grade de pano (as duas metades). */
  points: number
  dpr: number
  qualityLevel: number
}

/** Atalhos de cor do tecido (o seletor aceita qualquer outra). */
export const FABRIC_COLORS = [
  { label: 'Cor original', value: 'original' },
  { label: 'Vinho', value: '#5e1020' },
  { label: 'Azul-marinho', value: '#1b2a55' },
  { label: 'Verde-esmeralda', value: '#0f5040' },
  { label: 'Champanhe', value: '#c7a676' },
  { label: 'Rosé', value: '#c4868c' },
  { label: 'Marfim', value: '#e6dac4' },
  { label: 'Grafite', value: '#2a2628' },
]
