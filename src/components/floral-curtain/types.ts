/**
 * Parâmetros da cortina de glicínias. Tudo em pixels CSS e segundos.
 * Os valores 'auto' são resolvidos pelo motor conforme a tela e o aparelho.
 */
export interface FloralCurtainParams {
  /** Ramos da camada principal (a do meio). 'auto' = conforme a largura da tela. As outras camadas acompanham. */
  branchCount: number | 'auto'
  /** Densidade das flores (0 a 1): mais ramos cheios e mais sobreposição entre eles. */
  flowerDensity: number
  /** Comprimento dos ramos em relação à altura da tela (0,5 a 1,4). */
  branchLength: number
  /** Brisa suave em repouso (0 = parada, 1 = bem perceptível). */
  breeze: number
  /** Gravidade, em px/s². */
  gravity: number
  /** Elasticidade (0 a 1): força da mola que devolve cada ramo à posição de repouso e rigidez do ramo. */
  elasticity: number
  /** Amortecimento: fração da velocidade perdida a cada 1/60 s (0 a 0,2). */
  damping: number
  /** Raio de alcance do dedo/mouse, em px CSS. */
  interactionRadius: number
  /** Força do toque (0 a 2). */
  interactionStrength: number
  /** Profundidade (0 a 1): diferença de escala, foco, luz e paralaxe entre as 3 camadas. */
  depth: number
  /** Iluminação (0,5 a 1,5): luz do jardim sobre as flores. */
  lighting: number
  /** Duração total da abertura, em segundos. */
  openDuration: number
  /** Cor das flores (#rrggbb). Branco = a cor natural da foto. Só as pétalas mudam; folhas e talos ficam verdes. */
  flowerColor: string
  /** Intensidade da cor nas pétalas (0 = foto original, 1 = cor cheia). */
  colorStrength: number
}

export const DEFAULT_PARAMS: FloralCurtainParams = {
  branchCount: 'auto',
  flowerDensity: 0.65,
  branchLength: 1.05,
  breeze: 0.35,
  gravity: 1900,
  elasticity: 0.35,
  damping: 0.03,
  interactionRadius: 46,
  interactionStrength: 1,
  depth: 0.7,
  lighting: 1,
  openDuration: 3.4,
  flowerColor: '#ffffff',
  colorStrength: 0.85,
}

/** Parâmetros que exigem remontar os ramos (os demais valem na hora). */
export const STRUCTURAL_KEYS: (keyof FloralCurtainParams)[] = ['branchCount', 'flowerDensity', 'branchLength', 'depth']

export interface FloralCurtainStats {
  fps: number
  /** Tempo médio gasto por quadro (física + desenho), em ms. */
  workMs: number
  /** Ramos por camada: [fundo, meio, frente]. */
  branches: [number, number, number]
  dpr: number
  /** 0 = qualidade máxima; sobe quando o aparelho não aguenta. */
  qualityLevel: number
  /** Atlas em uso: 4096 ou 2048 px. */
  atlas: number
  renderer: string
}
