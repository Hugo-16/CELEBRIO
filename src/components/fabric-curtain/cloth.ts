/**
 * Física de pano (Verlet) de UMA metade da cortina.
 *
 * - Grade de `cols` x `rows` pontos; a linha de cima fica presa nas argolas
 *   do varão (pinX), que o motor move na abertura.
 * - Na vertical o tecido não estica (distância fixa). Na horizontal ele não
 *   estica mas pode franzir, até um mínimo: é assim que as dobras se juntam.
 * - A abraçadeira (tie) puxa uma faixa de linhas para um ponto na lateral:
 *   o tecido forma a "ampulheta" de cortina presa.
 * - `z` é a profundidade (para dentro da tela): o dedo afunda o tecido e a
 *   onda se espalha. Ela não muda a posição na tela, só a luz das dobras.
 */

export interface ClothPointer {
  /** segmento percorrido neste passo (px CSS) */
  x0: number
  y0: number
  x1: number
  y1: number
  vx: number
  vy: number
  radius: number
  strength: number
}

export interface ClothStepConfig {
  gravity: number
  /** fração da velocidade perdida a cada 1/60 s */
  damping: number
  /** brisa (0 a 1,5) */
  breeze: number
  /** tempo em segundos (para a brisa) */
  time: number
}

export interface TieState {
  /** 0 = solta, 1 = presa */
  strength: number
  x: number
  y: number
  /** meia largura da faixa presa (px) */
  half: number
  /** linha da grade presa pela abraçadeira */
  row: number
}

export class ClothPanel {
  readonly cols: number
  readonly rows: number
  readonly n: number
  x: Float32Array
  y: Float32Array
  px: Float32Array
  py: Float32Array
  z: Float32Array
  vz: Float32Array
  /** franzido em cada ponto: distância de repouso / distância atual (1 = liso) */
  gather: Float32Array
  pinX: Float32Array
  pinY = 0
  restDx: number
  restDy: number
  tie: TieState = { strength: 0, x: 0, y: 0, half: 10, row: 0 }
  /** semente da brisa (as duas metades não balançam iguais) */
  seed: number

  constructor(cols: number, rows: number, left: number, right: number, top: number, length: number, seed = 0) {
    this.cols = cols
    this.rows = rows
    this.n = cols * rows
    this.seed = seed
    const n = this.n
    this.x = new Float32Array(n)
    this.y = new Float32Array(n)
    this.px = new Float32Array(n)
    this.py = new Float32Array(n)
    this.z = new Float32Array(n)
    this.vz = new Float32Array(n)
    this.gather = new Float32Array(n).fill(1)
    this.pinX = new Float32Array(cols)
    this.restDx = (right - left) / (cols - 1)
    this.restDy = length / (rows - 1)
    this.pinY = top
    for (let c = 0; c < cols; c++) this.pinX[c] = left + c * this.restDx
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        this.x[i] = this.px[i] = this.pinX[c]
        this.y[i] = this.py[i] = top + r * this.restDy
      }
  }

  step(dt: number, cfg: ClothStepConfig, pointers: ClothPointer[], iterations: number) {
    const { cols, rows, x, y, px, py, z, vz } = this
    const keep = Math.pow(1 - Math.min(0.5, Math.max(0, cfg.damping)), dt * 60)
    const g = cfg.gravity * dt * dt
    const t = cfg.time
    const breeze = cfg.breeze

    // 1. inércia + gravidade + brisa
    for (let r = 1; r < rows; r++) {
      const fr = r / (rows - 1)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        const vx = (x[i] - px[i]) * keep
        const vy = (y[i] - py[i]) * keep
        px[i] = x[i]
        py[i] = y[i]
        // brisa: um sopro lento que atravessa o tecido, mais forte embaixo
        const wind =
          breeze > 0 ? breeze * fr * fr * 7 * (Math.sin(t * 0.9 + c * 0.32 + this.seed) * 0.6 + Math.sin(t * 1.7 - r * 0.21 + this.seed * 2.1) * 0.4) : 0
        x[i] += vx + wind * dt * dt * 60
        y[i] += vy + g
      }
    }

    // 2. dedo/mouse: arrasta o tecido junto e afunda (onda em z)
    for (const p of pointers) this.touch(p, dt)

    // 3. restrições
    const tie = this.tie
    for (let it = 0; it < iterations; it++) {
      // argolas
      for (let c = 0; c < cols; c++) {
        x[c] = this.pinX[c]
        y[c] = this.pinY
      }
      if (tie.strength > 0) this.applyTie(tie)
      this.constrain()
    }
    for (let c = 0; c < cols; c++) {
      x[c] = px[c] = this.pinX[c]
      y[c] = py[c] = this.pinY
    }

    // 4. onda de profundidade (mola + vizinhos), presa no alto
    const k = 90
    const spread = 260
    const zd = Math.pow(0.9, dt * 60)
    for (let r = 1; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        const l = c > 0 ? z[i - 1] : z[i]
        const rr = c < cols - 1 ? z[i + 1] : z[i]
        const u = z[i - cols]
        const d = r < rows - 1 ? z[i + cols] : z[i]
        const lap = l + rr + u + d - 4 * z[i]
        let a = -k * z[i] + spread * lap
        if (breeze > 0) a += breeze * 40 * Math.sin(t * 1.1 + c * 0.45 - r * 0.12 + this.seed)
        vz[i] = (vz[i] + a * dt) * zd
      }
    for (let i = cols; i < this.n; i++) z[i] += vz[i] * dt
    this.measureGather()
  }

  private touch(p: ClothPointer, dt: number) {
    const { cols, rows, x, y, vz } = this
    const R = p.radius
    const R2 = R * R
    const sx = p.x1 - p.x0
    const sy = p.y1 - p.y0
    const len2 = sx * sx + sy * sy
    const speed = Math.min(2600, Math.hypot(p.vx, p.vy))
    // o tecido acompanha só parte do gesto (atrito do dedo no pano)
    const drag = 0.22 * p.strength
    const maxMove = 6
    let mx = p.vx * dt * drag
    let my = p.vy * dt * drag * 0.45
    const m = Math.hypot(mx, my)
    if (m > maxMove) {
      mx *= maxMove / m
      my *= maxMove / m
    }
    for (let r = 1; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        let qx = p.x1
        let qy = p.y1
        if (len2 > 0.01) {
          const tt = Math.max(0, Math.min(1, ((x[i] - p.x0) * sx + (y[i] - p.y0) * sy) / len2))
          qx = p.x0 + sx * tt
          qy = p.y0 + sy * tt
        }
        const dx = x[i] - qx
        const dy = y[i] - qy
        const d2 = dx * dx + dy * dy
        if (d2 >= R2) continue
        const f = 1 - Math.sqrt(d2) / R
        const w = f * f * (3 - 2 * f)
        // mais solto embaixo (o alto está preso nas argolas)
        const free = Math.min(1, (r / (rows - 1)) * 1.6)
        x[i] += mx * w * free
        y[i] += my * w * free
        vz[i] -= w * p.strength * (30 + speed * 0.09) * dt * 60
      }
  }

  private applyTie(tie: TieState) {
    const { cols, rows, x, y } = this
    const s = Math.min(1, tie.strength)
    for (let dr = -2; dr <= 2; dr++) {
      const r = tie.row + dr
      if (r <= 0 || r >= rows) continue
      const wRow = dr === 0 ? 1 : Math.abs(dr) === 1 ? 0.55 : 0.2
      // a faixa presa: mais estreita no centro da abraçadeira
      const half = tie.half * (1 + Math.abs(dr) * 0.55)
      const ty = tie.y + dr * this.restDy * 0.42
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        // distribui as colunas dentro da faixa, na ordem (não cruzam)
        const target = tie.x + ((c / (cols - 1)) * 2 - 1) * half
        x[i] += (target - x[i]) * s * wRow * 0.5
        y[i] += (ty - y[i]) * s * wRow * 0.35
      }
    }
  }

  private constrain() {
    const { cols, rows, x, y, restDx, restDy } = this
    // vertical: comprimento fixo (o tecido não estica)
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols; c++) {
        const a = r * cols + c
        const b = a + cols
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        const diff = (d - restDy) / d
        if (r === 0) {
          x[b] -= dx * diff
          y[b] -= dy * diff
        } else {
          x[a] += dx * diff * 0.5
          y[a] += dy * diff * 0.5
          x[b] -= dx * diff * 0.5
          y[b] -= dy * diff * 0.5
        }
      }
    // horizontal: não estica; franze até um mínimo (menor perto da abraçadeira,
    // maior embaixo dela: o pano abre em leque abaixo do ponto preso)
    const tie = this.tie
    const below = Math.max(1, rows - 1 - tie.row)
    for (let r = 1; r < rows; r++) {
      let minK = 0.22
      if (tie.strength > 0) {
        const s = tie.strength
        if (r <= tie.row) {
          const near = 1 - Math.min(1, (tie.row - r) / Math.max(1, tie.row * 0.5))
          minK = 0.22 - 0.16 * s * near
        } else {
          const t = (r - tie.row) / below
          minK = 0.22 + (0.06 - 0.22 + 0.36 * Math.sqrt(t)) * s
        }
      }
      const minD = restDx * minK
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c
        const b = a + 1
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        if (d > restDx) {
          const diff = ((d - restDx) / d) * 0.5
          x[a] += dx * diff
          y[a] += dy * diff
          x[b] -= dx * diff
          y[b] -= dy * diff
        }
        // a ordem das colunas não se inverte (o pano não atravessa a si mesmo)
        const gap = x[b] - x[a]
        if (gap < minD) {
          const m = (minD - gap) * 0.5
          x[a] -= m
          x[b] += m
        }
      }
    }
    // flexão: a coluna não dobra sobre si mesma (o pano cai em vez de amassar)
    for (let r = 0; r < rows - 2; r++)
      for (let c = 0; c < cols; c++) {
        const a = r * cols + c
        const b = a + 2 * cols
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const d = Math.sqrt(dx * dx + dy * dy) || 1e-6
        const min = restDy * 1.7
        if (d >= min) continue
        const diff = ((d - min) / d) * 0.5
        if (r === 0) {
          x[b] -= dx * diff * 2
          y[b] -= dy * diff * 2
        } else {
          x[a] += dx * diff
          y[a] += dy * diff
          x[b] -= dx * diff
          y[b] -= dy * diff
        }
      }
  }

  private measureGather() {
    const { cols, rows, x, y, gather, restDx } = this
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        const a = c > 0 ? i - 1 : i
        const b = c < cols - 1 ? i + 1 : i
        const span = (b - a) * restDx
        const d = Math.hypot(x[b] - x[a], y[b] - y[a])
        gather[i] = Math.min(8, span / Math.max(0.5, d))
      }
  }

  /** energia de movimento (testes) */
  energy() {
    let e = 0
    for (let i = 0; i < this.n; i++) e += (this.x[i] - this.px[i]) ** 2 + (this.y[i] - this.py[i]) ** 2
    return e
  }

  /** maior estiramento vertical (1 = nenhum) */
  stretch() {
    let worst = 0
    const { cols, rows, x, y, restDy } = this
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols; c++) {
        const a = r * cols + c
        const b = a + cols
        worst = Math.max(worst, Math.hypot(x[b] - x[a], y[b] - y[a]) / restDy)
      }
    return worst
  }
}
