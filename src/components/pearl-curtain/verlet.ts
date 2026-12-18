/**
 * Simulação física dos fios de pérolas: integração de Verlet com restrições
 * de distância (cada fio é uma corrente de pontos presa no topo).
 *
 * Implementação própria (sem código copiado). A ideia de Verlet + restrições
 * de distância é a clássica de Thomas Jakobsen ("Advanced Character Physics",
 * 2001), a mesma usada em guerrillacontra/html5-es6-physics-rope (MIT).
 *
 * Os dados ficam em Float32Array contínuos (struct of arrays) para caber em
 * cache e não gerar lixo para o coletor a cada quadro.
 */

export interface StrandLayout {
  /** x de repouso do ponto de fixação, em px CSS */
  x: number
  /** 0 = camada de trás, 1 = da frente */
  layer: number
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
  /** distância mínima entre fios vizinhos da mesma camada (≈ diâmetro) */
  minGap: number
}

export class CurtainSimulation {
  readonly strands: number
  readonly nodes: number
  readonly segment: number
  /** altura do ponto de fixação de cada fio (varia um pouco: as pérolas não formam fileiras) */
  readonly anchorY: Float32Array
  /** posição atual e anterior de cada ponto: índice = fio * nodes + ponto */
  x: Float32Array
  y: Float32Array
  px: Float32Array
  py: Float32Array
  /** ponto de fixação atual de cada fio (a abertura o move) */
  anchorX: Float32Array
  /** x de repouso do ponto de fixação */
  restX: Float32Array
  layer: Uint8Array
  phase: Float32Array
  /** fio de cada camada, em ordem de x (para colisão entre vizinhos) */
  private byLayer: Int32Array[]
  /** ponto agarrado pelo mouse: índice global ou -1 */
  grabbed = -1
  grabX = 0
  grabY = 0
  time = 0

  constructor(layout: StrandLayout[], nodes: number, segment: number, anchorY: number) {
    this.strands = layout.length
    this.nodes = nodes
    this.segment = segment
    this.anchorY = new Float32Array(layout.length)
    const total = this.strands * nodes
    this.x = new Float32Array(total)
    this.y = new Float32Array(total)
    this.px = new Float32Array(total)
    this.py = new Float32Array(total)
    this.anchorX = new Float32Array(this.strands)
    this.restX = new Float32Array(this.strands)
    this.layer = new Uint8Array(this.strands)
    this.phase = new Float32Array(this.strands)
    for (let s = 0; s < this.strands; s++) {
      const { x, layer } = layout[s]
      this.anchorX[s] = x
      this.restX[s] = x
      this.layer[s] = layer
      this.phase[s] = hash(s * 7.13) * Math.PI * 2
      const ay = (this.anchorY[s] = anchorY - hash(s * 5.77 + 1.3) * segment)
      for (let j = 0; j < nodes; j++) {
        const i = s * nodes + j
        this.x[i] = this.px[i] = x
        this.y[i] = this.py[i] = ay + j * segment
      }
    }
    const layers: number[][] = [[], []]
    for (let s = 0; s < this.strands; s++) layers[this.layer[s]].push(s)
    this.byLayer = layers.map((l) => Int32Array.from(l.sort((a, b) => this.restX[a] - this.restX[b])))
  }

  /** Avança um passo de tempo fixo `dt` (s). */
  step(dt: number, cfg: SimSettings, obstacles: Obstacle[], iterations: number) {
    this.time += dt
    this.integrate(dt, cfg)
    for (const o of obstacles) this.collide(o, dt)
    for (let k = 0; k < iterations; k++) {
      this.solveConstraints()
      this.longRangeAttach()
      if (k === iterations - 2 || iterations === 1) this.separateNeighbours(cfg.minGap)
    }
    // segunda passada de colisão: o dedo "vence" a restrição no fim do passo
    for (const o of obstacles) this.collide(o, 0)
  }

  private integrate(dt: number, cfg: SimSettings) {
    const { nodes, x, y, px, py } = this
    const keep = Math.pow(1 - Math.min(0.5, Math.max(0, cfg.damping)), dt * 60)
    const g = cfg.gravity * dt * dt
    const t = this.time
    // brisa: aceleração lateral pequena (px/s²), mais forte embaixo
    const breeze = cfg.breeze * 38 * dt * dt
    for (let s = 0; s < this.strands; s++) {
      const ph = this.phase[s]
      // rajada lenta e irregular, diferente para cada fio
      const gust = Math.sin(t * 0.55 + ph) * 0.6 + Math.sin(t * 1.37 + ph * 1.7) * 0.4
      const base = s * nodes
      for (let j = 1; j < nodes; j++) {
        const i = base + j
        if (i === this.grabbed) continue
        const vx = (x[i] - px[i]) * keep
        const vy = (y[i] - py[i]) * keep
        px[i] = x[i]
        py[i] = y[i]
        const depth = j / nodes
        x[i] += vx + breeze * depth * (gust + Math.sin(t * 2.3 + j * 0.21 + ph) * 0.35)
        y[i] += vy + g
      }
      // o primeiro ponto acompanha o trilho (a abertura move o trilho)
      const a = base
      px[a] = x[a]
      py[a] = y[a]
      x[a] = this.anchorX[s]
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

  /** Restrições de distância entre pérolas vizinhas (Gauss-Seidel, de cima para baixo). */
  private solveConstraints() {
    const { nodes, x, y, segment } = this
    const g = this.grabbed
    for (let s = 0; s < this.strands; s++) {
      const base = s * nodes
      for (let j = 1; j < nodes; j++) {
        const a = base + j - 1
        const b = base + j
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        const diff = (d - segment) / d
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
   * "Long range attachment" (Kim, Chentanez e Müller, 2012): nenhuma pérola
   * fica mais longe do ponto de fixação do que o comprimento do fio até ela.
   * Impede o fio de esticar sem o efeito colateral instável de "seguir o líder".
   */
  private longRangeAttach() {
    const { nodes, x, y, segment } = this
    for (let s = 0; s < this.strands; s++) {
      const base = s * nodes
      const ax = x[base]
      const ay = y[base]
      for (let j = 2; j < nodes; j++) {
        const i = base + j
        if (i === this.grabbed) continue
        const dx = x[i] - ax
        const dy = y[i] - ay
        const max = j * segment
        const d2 = dx * dx + dy * dy
        if (d2 <= max * max) continue
        const k = max / Math.sqrt(d2)
        x[i] = ax + dx * k
        y[i] = ay + dy * k
      }
    }
  }

  /**
   * Fios vizinhos da mesma camada não se atravessam: pérolas que se tocam
   * se afastam (colisão círculo-círculo, metade para cada lado, com limite
   * para nunca injetar energia).
   */
  private separateNeighbours(minGap: number) {
    const { nodes, x, y } = this
    const min2 = minGap * minGap
    const maxPush = minGap * 0.25
    for (const list of this.byLayer) {
      for (let k = 0; k + 1 < list.length; k++) {
        const sa = list[k] * nodes
        const sb = list[k + 1] * nodes
        for (let j = 1; j < nodes; j++) {
          const a = sa + j
          const b = sb + j
          const dx = x[b] - x[a]
          if (dx >= minGap || dx <= -minGap) continue
          const dy = y[b] - y[a]
          const d2 = dx * dx + dy * dy
          if (d2 >= min2 || d2 < 1e-6) continue
          const d = Math.sqrt(d2)
          const push = Math.min(maxPush, (minGap - d) * 0.5)
          const ux = (dx / d) * push
          const uy = (dy / d) * push
          if (a !== this.grabbed) {
            x[a] -= ux
            y[a] -= uy
          }
          if (b !== this.grabbed) {
            x[b] += ux
            y[b] += uy
          }
        }
      }
    }
  }

  /**
   * Colisão local com o dedo/mouse, tratado como uma cápsula que varre o
   * trajeto do último passo. Só os pontos dentro do raio são tocados, e a
   * força depende de onde, para onde e com que velocidade o ponteiro passa.
   */
  private collide(o: Obstacle, dt: number) {
    const { nodes, x, y, px, py } = this
    const r = o.radius
    const minX = Math.min(o.x0, o.x1) - r
    const maxX = Math.max(o.x0, o.x1) + r
    const minY = Math.min(o.y0, o.y1) - r
    const maxY = Math.max(o.y0, o.y1) + r
    const sx = o.x1 - o.x0
    const sy = o.y1 - o.y0
    const len2 = sx * sx + sy * sy
    const speed = Math.hypot(o.vx, o.vy)
    // quanto da invasão é corrigida: devagar o dedo "passa entre" as pérolas,
    // rápido ele arrasta tudo à frente
    const firm = Math.min(0.75, 0.22 + 0.2 * o.strength + speed / 9000)
    const transfer = 0.1 * o.strength
    // inclinação a partir da qual o fio escorrega por cima/baixo do dedo
    // (o dedo passa ENTRE as pérolas, em vez de arrastar a cortina toda)
    const slip = 0.22 + 0.16 * o.strength
    for (let s = 0; s < this.strands; s++) {
      const ax = this.anchorX[s]
      // corte rápido: fio inteiro longe do ponteiro (fios balançam até ~1/3 da altura)
      const base = s * nodes
      const mid = x[base + (nodes >> 1)]
      if ((ax < minX - 400 || ax > maxX + 400) && (mid < minX || mid > maxX)) continue
      for (let j = 1; j < nodes; j++) {
        const i = base + j
        const nx = x[i]
        const ny = y[i]
        if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue
        // ponto mais próximo no trajeto do ponteiro
        let t = len2 > 0 ? ((nx - o.x0) * sx + (ny - o.y0) * sy) / len2 : 1
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const cx = o.x0 + sx * t
        const cy = o.y0 + sy * t
        let dx = nx - cx
        let dy = ny - cy
        const d2 = dx * dx + dy * dy
        if (d2 >= r * r) continue
        let d = Math.sqrt(d2)
        if (d < 1e-3) {
          // bem no centro: empurra para o lado perpendicular ao movimento
          const m = Math.hypot(o.vx, o.vy) || 1
          dx = -o.vy / m
          dy = o.vx / m
          if (dx === 0 && dy === 0) dx = 1
          d = 1
        } else {
          dx /= d
          dy /= d
        }
        // fio já muito inclinado nessa direção: ele escorrega e volta balançando
        const tilt = (nx - ax) / Math.max(this.segment, ny - this.anchorY[s])
        if (tilt * dx > 0 && Math.abs(tilt) > slip) continue
        const falloff = 1 - d / r
        // fios são presos em cima: o empurrão é mais lateral do que vertical
        const pen = (r - d) * firm
        x[i] += dx * pen
        y[i] += dy * pen * 0.6
        if (dt > 0 && i !== this.grabbed) {
          // transfere parte da velocidade do ponteiro (direção + rapidez)
          let tvx = o.vx * dt * transfer * falloff
          let tvy = o.vy * dt * transfer * falloff * 0.5
          const max = 18
          const m = Math.hypot(tvx, tvy)
          if (m > max) {
            tvx *= max / m
            tvy *= max / m
          }
          px[i] -= tvx
          py[i] -= tvy
        }
      }
    }
  }

  /** Ponto mais próximo de (qx, qy) dentro do raio, ou -1. */
  nearest(qx: number, qy: number, radius: number): number {
    let best = -1
    let bestD = radius * radius
    const { x, y } = this
    for (let i = 0; i < x.length; i++) {
      if (i % this.nodes === 0) continue
      const dx = x[i] - qx
      const dy = y[i] - qy
      const d = dx * dx + dy * dy
      // prefere a camada da frente quando empata
      const bias = this.layer[(i / this.nodes) | 0] === 1 ? 0.8 : 1
      if (d * bias < bestD) {
        bestD = d * bias
        best = i
      }
    }
    return best
  }

  /** Agarra (ou solta, com -1) um ponto e o leva até (gx, gy), sem esticar o fio. */
  setGrab(index: number, gx = 0, gy = 0) {
    this.grabbed = index
    if (index < 0) return
    const s = (index / this.nodes) | 0
    const j = index % this.nodes
    // o alcance máximo é o comprimento do fio até ali
    const ax = this.anchorX[s]
    const reach = j * this.segment * 0.995
    let dx = gx - ax
    const ay = this.anchorY[s]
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
