/**
 * Física dos ramos de glicínia: cada ramo é um esqueleto de pontos ligados
 * (corda), integrado com Verlet e preso no topo.
 *
 * - Verlet (Jakobsen, "Advanced Character Physics", 2001) com passo fixo.
 * - Restrições de distância entre pontos vizinhos (o ramo não estica).
 * - "Long range attachment" (Kim, Chentanez e Müller, 2012): nenhum ponto fica
 *   mais longe do topo do que o comprimento do ramo até ele. É o que mantém a
 *   textura sem esticar as pétalas, mesmo com o dedo puxando rápido.
 * - Rigidez de flexão (restrição entre pontos alternados) e mola de forma:
 *   o ramo volta sozinho ao repouso, como um cacho de verdade.
 * - Colisão local com o dedo/mouse (cápsula varrida no passo) e entre ramos
 *   vizinhos da mesma camada (as reações secundárias).
 *
 * Implementação própria, sem código copiado. Os dados ficam em Float32Array
 * contínuos para não gerar lixo para o coletor a cada quadro.
 */

export interface BranchLayout {
  /** x de repouso do ponto de fixação, em px CSS */
  x: number
  /** y do ponto de fixação (normalmente acima da tela) */
  y: number
  /** comprimento total do ramo, em px CSS */
  length: number
  /** meia largura das flores, em px CSS (alcance da colisão) */
  halfWidth: number
  /** 0 = fundo, 1 = meio, 2 = frente */
  layer: 0 | 1 | 2
}

export interface Obstacle {
  /** segmento varrido pelo dedo/mouse neste passo */
  x0: number
  y0: number
  x1: number
  y1: number
  /** velocidade do ponteiro, px/s */
  vx: number
  vy: number
  radius: number
  strength: number
}

export interface SimSettings {
  gravity: number
  damping: number
  breeze: number
  /** 0 a 1: mola de forma + rigidez de flexão */
  elasticity: number
}

/** quanto cada camada sente o dedo (o fundo só balança de leve) */
const LAYER_TOUCH = [0.3, 1, 0.9]
/** camadas mais distantes parecem mais lentas: amortecimento e brisa diferentes */
const LAYER_DAMP = [1.25, 1, 0.92]
const LAYER_BREEZE = [0.7, 1, 1.15]

export class FloralSimulation {
  readonly branches: number
  readonly nodes: number
  /** comprimento de cada segmento, por ramo */
  readonly seg: Float32Array
  readonly halfWidth: Float32Array
  readonly layer: Uint8Array
  readonly phase: Float32Array
  /** posição atual e anterior de cada ponto: índice = ramo * nodes + ponto */
  x: Float32Array
  y: Float32Array
  px: Float32Array
  py: Float32Array
  /** ponto de fixação atual (a abertura o move) e de repouso */
  anchorX: Float32Array
  anchorY: Float32Array
  restX: Float32Array
  /** ramos de cada camada, em ordem de x (colisão entre vizinhos) */
  private byLayer: Int32Array[]
  grabbed = -1
  grabX = 0
  grabY = 0
  time = 0

  constructor(layout: BranchLayout[], nodes: number) {
    const n = layout.length
    this.branches = n
    this.nodes = nodes
    this.seg = new Float32Array(n)
    this.halfWidth = new Float32Array(n)
    this.layer = new Uint8Array(n)
    this.phase = new Float32Array(n)
    this.anchorX = new Float32Array(n)
    this.anchorY = new Float32Array(n)
    this.restX = new Float32Array(n)
    const total = n * nodes
    this.x = new Float32Array(total)
    this.y = new Float32Array(total)
    this.px = new Float32Array(total)
    this.py = new Float32Array(total)
    layout.forEach((b, s) => {
      this.seg[s] = b.length / (nodes - 1)
      this.halfWidth[s] = b.halfWidth
      this.layer[s] = b.layer
      this.phase[s] = hash(s * 7.13 + b.x * 0.01) * Math.PI * 2
      this.anchorX[s] = this.restX[s] = b.x
      this.anchorY[s] = b.y
      for (let j = 0; j < nodes; j++) {
        const i = s * nodes + j
        this.x[i] = this.px[i] = b.x
        this.y[i] = this.py[i] = b.y + j * this.seg[s]
      }
    })
    const lists: number[][] = [[], [], []]
    for (let s = 0; s < n; s++) lists[this.layer[s]].push(s)
    this.byLayer = lists.map((l) => Int32Array.from(l.sort((a, b) => this.restX[a] - this.restX[b])))
  }

  /** Avança um passo fixo `dt` (s). */
  step(dt: number, cfg: SimSettings, obstacles: Obstacle[], iterations: number) {
    this.time += dt
    this.integrate(dt, cfg)
    for (const o of obstacles) this.collide(o, dt)
    const bend = 0.2 + 0.6 * clamp01(cfg.elasticity)
    for (let k = 0; k < iterations; k++) {
      this.solveDistances()
      this.solveBending(bend)
      this.longRangeAttach()
      if (k === iterations - 2 || iterations === 1) this.separateNeighbours()
    }
    for (const o of obstacles) this.collide(o, 0)
  }

  private integrate(dt: number, cfg: SimSettings) {
    const { nodes, x, y, px, py } = this
    const g = cfg.gravity * dt * dt
    const t = this.time
    const spring = clamp01(cfg.elasticity) * 2.6 * dt
    const breezeBase = cfg.breeze * 46 * dt * dt
    for (let s = 0; s < this.branches; s++) {
      const L = this.layer[s]
      const keep = Math.pow(1 - Math.min(0.5, Math.max(0, cfg.damping * LAYER_DAMP[L])), dt * 60)
      const ph = this.phase[s]
      const ax = this.anchorX[s]
      // brisa: uma rajada lenta que atravessa o jardim (onda em x) + oscilações
      // próprias de cada ramo, em frequências que não se repetem juntas
      const wave = Math.sin(t * 0.42 - ax * 0.006 + ph * 0.3)
      const gust = wave * 0.55 + Math.sin(t * 0.93 + ph) * 0.3 + Math.sin(t * 1.71 + ph * 2.3) * 0.15
      const breeze = breezeBase * LAYER_BREEZE[L]
      const base = s * nodes
      for (let j = 1; j < nodes; j++) {
        const i = base + j
        if (i === this.grabbed) continue
        const depth = j / (nodes - 1)
        const vx = (x[i] - px[i]) * keep
        const vy = (y[i] - py[i]) * keep
        px[i] = x[i]
        py[i] = y[i]
        // mola de forma: puxa de volta para a vertical sob o ponto de fixação
        const pull = (ax - x[i]) * spring * (0.35 + 0.65 * (1 - depth))
        x[i] += vx + pull + breeze * depth * (gust + Math.sin(t * 2.6 + j * 0.37 + ph) * 0.22)
        y[i] += vy + g
      }
      const a = base
      px[a] = x[a]
      py[a] = y[a]
      x[a] = ax
      y[a] = this.anchorY[s]
    }
    if (this.grabbed >= 0) {
      const i = this.grabbed
      px[i] = x[i]
      py[i] = y[i]
      x[i] = this.grabX
      y[i] = this.grabY
    }
  }

  private solveDistances() {
    const { nodes, x, y } = this
    const g = this.grabbed
    for (let s = 0; s < this.branches; s++) {
      const base = s * nodes
      const seg = this.seg[s]
      for (let j = 1; j < nodes; j++) {
        const a = base + j - 1
        const b = base + j
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        const diff = (d - seg) / d
        const aFixed = j === 1 || a === g
        const bFixed = b === g
        if (aFixed && !bFixed) {
          x[b] -= dx * diff
          y[b] -= dy * diff
        } else if (!aFixed && bFixed) {
          x[a] += dx * diff
          y[a] += dy * diff
        } else if (!aFixed && !bFixed) {
          x[a] += dx * diff * 0.5
          y[a] += dy * diff * 0.5
          x[b] -= dx * diff * 0.5
          y[b] -= dy * diff * 0.5
        }
      }
    }
  }

  /**
   * Rigidez de flexão: pontos alternados (j-1, j+1) tendem a ficar a 2 segmentos.
   * Só afasta (nunca aproxima além do reto) e com rigidez parcial: o ramo curva,
   * mas não dobra em ângulo como uma corrente.
   */
  private solveBending(k: number) {
    const { nodes, x, y } = this
    const g = this.grabbed
    for (let s = 0; s < this.branches; s++) {
      const base = s * nodes
      const rest = this.seg[s] * 1.94
      for (let j = 1; j + 1 < nodes; j++) {
        const a = base + j - 1
        const b = base + j + 1
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        if (d >= rest) continue
        const diff = ((d - rest) / d) * k
        const aFixed = j === 1 || a === g
        const bFixed = b === g
        if (aFixed && !bFixed) {
          x[b] -= dx * diff
          y[b] -= dy * diff
        } else if (!aFixed && bFixed) {
          x[a] += dx * diff
          y[a] += dy * diff
        } else if (!aFixed) {
          x[a] += dx * diff * 0.5
          y[a] += dy * diff * 0.5
          x[b] -= dx * diff * 0.5
          y[b] -= dy * diff * 0.5
        }
      }
    }
  }

  private longRangeAttach() {
    const { nodes, x, y } = this
    for (let s = 0; s < this.branches; s++) {
      const base = s * nodes
      const ax = x[base]
      const ay = y[base]
      const seg = this.seg[s]
      for (let j = 2; j < nodes; j++) {
        const i = base + j
        if (i === this.grabbed) continue
        const dx = x[i] - ax
        const dy = y[i] - ay
        const max = j * seg
        const d2 = dx * dx + dy * dy
        if (d2 <= max * max) continue
        const k = max / Math.sqrt(d2)
        x[i] = ax + dx * k
        y[i] = ay + dy * k
      }
    }
  }

  /**
   * Ramos vizinhos da mesma camada se encostam e se empurram de leve:
   * quando o dedo afasta um ramo, o do lado também reage um pouco.
   */
  private separateNeighbours() {
    const { nodes, x } = this
    for (let L = 1; L < 3; L++) {
      const list = this.byLayer[L]
      for (let k = 0; k + 1 < list.length; k++) {
        const sa = list[k]
        const sb = list[k + 1]
        const min = (this.halfWidth[sa] + this.halfWidth[sb]) * 0.3
        // sobreposição natural no repouso não conta: só o que se aproximou além dela
        const lim = Math.min(min, (this.anchorX[sb] - this.anchorX[sa]) * 0.6)
        for (let j = 3; j < nodes; j++) {
          const a = sa * nodes + j
          const b = sb * nodes + j
          const dx = x[b] - x[a]
          if (dx >= lim) continue
          // empurrão pequeno: o vizinho só "sente" o ramo que chegou (sem efeito dominó)
          const push = Math.min(1.2, (lim - dx) * 0.18)
          if (a !== this.grabbed) x[a] -= push * 0.5
          if (b !== this.grabbed) x[b] += push * 0.5
        }
      }
    }
  }

  /** Colisão local com o dedo/mouse: só o que está no raio, com força conforme a velocidade. */
  private collide(o: Obstacle, dt: number) {
    const { nodes, x, y, px, py } = this
    const sx = o.x1 - o.x0
    const sy = o.y1 - o.y0
    const len2 = sx * sx + sy * sy
    const speed = Math.hypot(o.vx, o.vy)
    const firm = Math.min(0.5, 0.18 + 0.14 * o.strength + speed / 16000)
    const minX = Math.min(o.x0, o.x1)
    const maxX = Math.max(o.x0, o.x1)
    const minY = Math.min(o.y0, o.y1)
    const maxY = Math.max(o.y0, o.y1)
    for (let s = 0; s < this.branches; s++) {
      const L = this.layer[s]
      const touch = LAYER_TOUCH[L] * o.strength
      if (touch <= 0) continue
      const r = o.radius + this.halfWidth[s] * 0.45
      const base = s * nodes
      const ax = this.anchorX[s]
      const tip = x[base + nodes - 1]
      const mid = x[base + (nodes >> 1)]
      if (Math.min(ax, tip, mid) - r > maxX || Math.max(ax, tip, mid) + r < minX) continue
      const slip = 0.3 + 0.18 * o.strength
      for (let j = 1; j < nodes; j++) {
        const i = base + j
        const nx = x[i]
        const ny = y[i]
        if (nx < minX - r || nx > maxX + r || ny < minY - r || ny > maxY + r) continue
        let t = len2 > 0 ? ((nx - o.x0) * sx + (ny - o.y0) * sy) / len2 : 1
        t = t < 0 ? 0 : t > 1 ? 1 : t
        let dx = nx - (o.x0 + sx * t)
        let dy = ny - (o.y0 + sy * t)
        const d2 = dx * dx + dy * dy
        if (d2 >= r * r) continue
        let d = Math.sqrt(d2)
        if (d < 1e-3) {
          const m = speed || 1
          dx = -o.vy / m
          dy = o.vx / m
          if (dx === 0 && dy === 0) dx = 1
          d = 1
        } else {
          dx /= d
          dy /= d
        }
        // ramo já muito inclinado para esse lado: ele escorrega e volta balançando
        const tilt = (nx - ax) / Math.max(this.seg[s], ny - this.anchorY[s])
        if (tilt * dx > 0 && Math.abs(tilt) > slip) continue
        const depth = j / (nodes - 1)
        const falloff = 1 - d / r
        const pen = (r - d) * firm * touch
        const mx = dx * pen
        const my = dy * pen * 0.35
        x[i] += mx
        y[i] += my
        // no Verlet, mover o ponto cria velocidade; aqui só uma parte vira
        // impulso (o resto é afastamento), senão o ramo seria arremessado
        px[i] += mx * 0.7
        py[i] += my * 0.7
        if (dt > 0 && i !== this.grabbed) {
          // parte da velocidade do dedo passa para o ramo; as pontas recebem mais
          const w = 0.035 * touch * falloff * (0.4 + 0.8 * depth)
          let vx = x[i] - px[i] + o.vx * dt * w
          let vy = y[i] - py[i] + o.vy * dt * w * 0.35
          // teto de velocidade (px por passo): cacho é pesado, não voa
          const m = Math.hypot(vx, vy)
          const max = 5
          if (m > max) {
            vx *= max / m
            vy *= max / m
          }
          px[i] = x[i] - vx
          py[i] = y[i] - vy
        }
      }
    }
  }

  /** Ponto mais próximo de (qx, qy) dentro do raio (prefere as camadas da frente), ou -1. */
  nearest(qx: number, qy: number, radius: number): number {
    let best = -1
    let bestD = radius * radius
    const { x, y, nodes } = this
    for (let i = 0; i < x.length; i++) {
      const j = i % nodes
      if (j < 2) continue
      const s = (i / nodes) | 0
      if (this.layer[s] === 0) continue
      const dx = x[i] - qx
      const dy = y[i] - qy
      const d = (dx * dx + dy * dy) * (this.layer[s] === 2 ? 0.8 : 1)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    return best
  }

  /** Agarra (ou solta, com -1) um ponto e o leva até (gx, gy), sem esticar o ramo. */
  setGrab(index: number, gx = 0, gy = 0) {
    this.grabbed = index
    if (index < 0) return
    const s = (index / this.nodes) | 0
    const j = index % this.nodes
    const ax = this.anchorX[s]
    const ay = this.anchorY[s]
    const reach = j * this.seg[s] * 0.995
    let dx = gx - ax
    let dy = gy - ay
    const d = Math.hypot(dx, dy)
    if (d > reach) {
      dx *= reach / d
      dy *= reach / d
    }
    this.grabX = ax + dx
    this.grabY = ay + dy
  }
}

/** Pseudoaleatório determinístico em [0, 1). */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}
