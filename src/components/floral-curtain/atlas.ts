import data from './assets/glicinias.json'
import sharp4096 from './assets/glicinias-4096.webp?url'
import sharp2048 from './assets/glicinias-2048.webp?url'
import soft from './assets/glicinias-desfoque.webp?url'

/**
 * Atlas das 12 fotos de ramos de glicínia (fundo transparente), montado por
 * scripts/glicinias/montar-atlas.py. As coordenadas valem para o atlas de
 * 4096 px; os outros usam as mesmas proporções (uv de 0 a 1).
 */
export interface BranchArt {
  id: number
  x: number
  y: number
  w: number
  h: number
  /** posição do talo na largura da foto (0 a 1) */
  anchor: number
  /** fração da foto coberta por flores */
  density: number
}

export const ATLAS = data.atlas as [number, number]
export const BRANCHES = data.branches as BranchArt[]

export function atlasUrls(big: boolean) {
  return { sharp: big ? sharp4096 : sharp2048, soft }
}
