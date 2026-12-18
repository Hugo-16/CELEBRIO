import { bakeAtlas, type SpriteAtlas, type SpriteOptions } from './pearlSprites'
import { CurtainSimulation, hash, type Obstacle, type StrandLayout } from './verlet'
import { DEFAULT_PARAMS, STRUCTURAL_KEYS, type PearlCurtainParams, type PearlCurtainStats } from './types'

/**
 * Motor da cortina: cria os fios, roda a física num passo fixo, lê o
 * ponteiro (Pointer Events) e desenha tudo num único <canvas> 2D.
 * Não depende de React: o componente só o cria, ajusta e destrói.
 */

const STEP = 1 / 120 // passo fixo da física (s)
const MAX_STEPS = 4
const SEEDS = 2 // variações de madrepérola por cor
/** tamanhos assados (em fração da variação): cada pérola usa um, sem redimensionar ao desenhar */
const SIZE_STEPS = [-1, -0.4, 0.3, 1]

interface PointerState {
  id: number
  type: string
  x: number
  y: number
  /** onde estava no último passo da física */
  simX: number
  simY: number
  vx: number
  vy: number
  lastT: number
  down: boolean
  grabbing: boolean
}

export interface EngineOptions {
  reducedMotion?: boolean
  onStats?: (s: PearlCurtainStats) => void
}

export class PearlCurtainEngine {
  params: PearlCurtainParams
  private container: HTMLElement
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private shadow: HTMLCanvasElement
  private sctx: CanvasRenderingContext2D
  private reduced: boolean
  private onStats?: (s: PearlCurtainStats) => void

  sim!: CurtainSimulation
  private W = 0
  private H = 0
  private dpr = 1
  private d = 10 // diâmetro médio (px CSS)
  private coverH = 0
  private atlas: SpriteAtlas | null = null
  /** sprite (índice no atlas) de cada pérola */
  private sprite!: Uint16Array
  private pointers = new Map<number, PointerState>()
  private raf = 0
  private last = 0
  private acc = 0
  private running = false
  private destroyed = false
  private ro?: ResizeObserver
  private resizeTimer = 0
  private quality = 0
  private workAvg = 0
  private frames = 0
  private fpsAvg = 60
  private statsT = 0
  private opening = { part: 0, slide: 0, kicked: false }
  private locked = false // durante a abertura não reconstrói

  constructor(container: HTMLElement, canvas: HTMLCanvasElement, params: Partial<PearlCurtainParams> = {}, opts: EngineOptions = {}) {
    this.container = container
    this.canvas = canvas
    this.params = { ...DEFAULT_PARAMS, ...params }
    this.reduced = !!opts.reducedMotion
    this.onStats = opts.onStats
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) throw new Error('Canvas 2D indisponível')
    this.ctx = ctx
    this.shadow = document.createElement('canvas')
    this.sctx = this.shadow.getContext('2d')!
    this.quality = detectLowEnd() ? 1 : 0
    this.build()
    this.bind()
  }

  // ---------------------------------------------------------------- montagem

  private build() {
    const rect = this.container.getBoundingClientRect()
    this.W = Math.max(1, Math.round(rect.width))
    this.H = Math.max(1, Math.round(rect.height))
    const p = this.params
    const q = this.quality
    this.dpr = Math.min(window.devicePixelRatio || 1, [2, 1.6, 1.25][q] ?? 1)
    const d = (this.d = p.pearlSize === 'auto' ? clamp(this.W / 42, 9, 15) : clamp(p.pearlSize, 3, 40))
    const layers = p.layers === 1 ? 1 : 2
    const spacing = d * Math.max(1.02, p.pearlSpacing)

    // fios: em cada camada um a cada ~2 diâmetros; as camadas se intercalam
    let perLayer: number
    if (p.strandCount === 'auto') {
      const gap = d * (layers === 2 ? 2.5 : 1.45)
      perLayer = Math.ceil(this.W / gap) + 1
      perLayer = Math.round(perLayer * [1, 0.85, 0.7][q])
      perLayer = Math.min(perLayer, layers === 2 ? 90 : 150)
    } else {
      perLayer = Math.max(1, Math.round(p.strandCount / layers))
    }
    // a cortina cobre um pouco além da tela (a barra do Safari muda a altura)
    this.coverH = Math.max(this.H, window.innerHeight || 0) * 1.08 + spacing * 2
    let nodes: number
    let segment: number
    if (p.pearlsPerStrand === 'auto') {
      segment = spacing
      nodes = Math.ceil(this.coverH / segment) + 1
    } else {
      const n = Math.max(2, Math.round(p.pearlsPerStrand))
      segment = Math.max(d * 1.02, this.coverH / n)
      nodes = n + 1
    }

    const layout: StrandLayout[] = []
    const gap = (this.W + d * 2) / perLayer
    for (let l = 0; l < layers; l++) {
      const layerId = layers === 1 ? 1 : l // 0 = trás, 1 = frente
      const offset = layerId === 0 ? gap * 0.5 : 0
      for (let k = 0; k < perLayer; k++) {
        const jitter = (hash(k * 3.1 + l * 91.7) - 0.5) * gap * 0.3
        layout.push({ x: -d + gap * (k + 0.25) + offset + jitter, layer: layerId })
      }
    }
    this.sim = new CurtainSimulation(layout, nodes, segment, -segment * 0.6)

    // cada pérola sorteia (de forma estável) cor, madrepérola e tamanho
    const total = layout.length * nodes
    const palette = p.palette.length ? p.palette : DEFAULT_PARAMS.palette
    const looks = palette.length * SEEDS
    const perLayerSprites = looks * SIZE_STEPS.length
    this.sprite = new Uint16Array(total)
    for (let i = 0; i < total; i++) {
      const look = Math.floor(hash(i * 1.618 + 0.3) * looks) % looks
      // tamanhos do meio são mais comuns (como pérolas selecionadas)
      const r = hash(i * 2.731 + 9.1)
      const sz = r < 0.12 ? 0 : r < 0.5 ? 1 : r < 0.88 ? 2 : 3
      const layer = this.sim.layer[(i / nodes) | 0]
      this.sprite[i] = layer * perLayerSprites + look * SIZE_STEPS.length + sz
    }
    this.bakeSprites(palette)
    this.resizeCanvas()
    this.opening.kicked = false
    if (this.opening.slide > 0 || this.opening.part > 0) this.applyOpening()
  }

  private bakeSprites(palette: string[]) {
    const p = this.params
    const v = clamp(p.sizeVariation, 0, 0.45)
    const R = (this.d / 2) * this.dpr
    const specs: SpriteOptions[] = []
    // camada 0 (trás): menor, mais escura e levemente fora de foco
    for (const layer of [0, 1]) {
      palette.forEach((color, ci) => {
        for (let s = 0; s < SEEDS; s++) {
          const seed = s / SEEDS + ci * 0.17 + layer * 0.5
          for (const step of SIZE_STEPS) {
            const radius = R * (1 + v * step) * (layer === 0 ? 0.86 : 1)
            specs.push(
              layer === 0
                ? { radius, color, seed, iridescence: p.iridescence * 0.8, brightness: 0.78, softness: 1.4 }
                : { radius, color, seed, iridescence: p.iridescence, brightness: 1, softness: 0 },
            )
          }
        }
      })
    }
    this.atlas = bakeAtlas(specs)
  }

  private resizeCanvas() {
    const { W, H, dpr } = this
    this.canvas.width = Math.round(W * dpr)
    this.canvas.height = Math.round(H * dpr)
    this.canvas.style.width = `${W}px`
    this.canvas.style.height = `${H}px`
    this.shadow.width = Math.max(1, Math.ceil(W / 4))
    this.shadow.height = Math.max(1, Math.ceil(H / 4))
  }

  /** Atualiza parâmetros. Os estruturais reconstroem os fios. */
  setParams(next: Partial<PearlCurtainParams>) {
    const prev = this.params
    this.params = { ...prev, ...next }
    const structural = STRUCTURAL_KEYS.some((k) => JSON.stringify(prev[k]) !== JSON.stringify(this.params[k]))
    if (structural && !this.locked) this.build()
  }

  // --------------------------------------------------------------- abertura

  /**
   * Estado da abertura, de 0 a 1 (o GSAP do componente anima estes valores):
   *  - part: os fios do centro se afastam delicadamente;
   *  - slide: as duas metades deslizam para as laterais (o centro sai primeiro).
   * Só o ponto de fixação é movido; o balanço vem da física.
   */
  setOpening(part: number, slide: number) {
    this.opening.part = part
    this.opening.slide = slide
    this.locked = part > 0 || slide > 0
    if (part > 0 && !this.opening.kicked) {
      this.opening.kicked = true
      this.kickFromCenter()
    }
    this.applyOpening()
  }

  private applyOpening() {
    const { sim, W, d } = this
    const { part, slide } = this.opening
    const c = W / 2
    const margin = d * 4 + W * 0.04
    for (let s = 0; s < sim.strands; s++) {
      const rest = sim.restX[s]
      const dx = rest - c
      const side = dx < 0 ? -1 : 1
      const nd = Math.min(1, Math.abs(dx) / c)
      const partOff = side * W * 0.045 * part * Math.pow(1 - nd, 1.6)
      const delay = 0.32 * nd
      const ps = smoothstep01((slide - delay) / (1 - 0.32))
      sim.anchorX[s] = rest + partOff * (1 - ps) + side * (c + margin) * ps
    }
  }

  /** Empurrãozinho para fora no começo da abertura: o centro "respira". */
  private kickFromCenter() {
    if (this.reduced) return
    const { sim, W } = this
    const c = W / 2
    for (let s = 0; s < sim.strands; s++) {
      const dx = sim.restX[s] - c
      const side = dx < 0 ? -1 : 1
      const nd = Math.min(1, Math.abs(dx) / c)
      const k = Math.pow(1 - nd, 2) * 2.4 * side
      for (let j = 1; j < sim.nodes; j++) {
        const i = s * sim.nodes + j
        sim.px[i] -= k * (j / sim.nodes) * (0.7 + 0.6 * hash(i))
      }
    }
  }

  // ------------------------------------------------------------- ponteiro

  private bind() {
    const el = this.container
    el.addEventListener('pointerdown', this.onDown)
    el.addEventListener('pointermove', this.onMove)
    el.addEventListener('pointerup', this.onUp)
    el.addEventListener('pointercancel', this.onUp)
    el.addEventListener('pointerleave', this.onLeave)
    // Safari iOS: garante que arrastar o dedo não role a página
    el.addEventListener('touchmove', this.onTouchMove, { passive: false })
    document.addEventListener('visibilitychange', this.onVisibility)
    this.ro = new ResizeObserver(() => {
      window.clearTimeout(this.resizeTimer)
      this.resizeTimer = window.setTimeout(() => this.onResize(), 120)
    })
    this.ro.observe(el)
  }

  private local(e: PointerEvent) {
    const r = this.container.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  private onTouchMove = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault()
  }

  private onDown = (e: PointerEvent) => {
    const onControl = (e.target as Element | null)?.closest?.('button, a, input, [data-pearl-ignore]')
    const { x, y } = this.local(e)
    const p = this.track(e, x, y)
    p.down = true
    if (onControl) return
    if (e.pointerType === 'mouse' && e.button === 0) {
      const idx = this.sim.nearest(x, y, this.params.interactionRadius * 1.1)
      if (idx >= 0) {
        p.grabbing = true
        this.sim.setGrab(idx, x, y)
        this.container.setPointerCapture?.(e.pointerId)
        this.container.dataset.grabbing = 'true'
      }
    }
  }

  private onMove = (e: PointerEvent) => {
    // eventos agrupados: em movimentos rápidos o navegador junta vários
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    const last = list.length ? list[list.length - 1] : e
    const { x, y } = this.local(last)
    const p = this.track(e, x, y)
    if (p.grabbing && this.sim.grabbed >= 0) this.sim.setGrab(this.sim.grabbed, x, y)
  }

  private onUp = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId)
    if (p?.grabbing) this.release()
    if (!p) return
    p.down = false
    p.grabbing = false
    if (e.pointerType !== 'mouse') this.pointers.delete(e.pointerId)
  }

  private onLeave = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId)
    if (p?.grabbing) return // com captura, o arraste continua fora
    this.pointers.delete(e.pointerId)
  }

  private release() {
    const { sim } = this
    const i = sim.grabbed
    sim.setGrab(-1)
    delete this.container.dataset.grabbing
    if (i < 0) return
    // limita a velocidade do "arremesso" para não esticar o fio
    const vx = sim.x[i] - sim.px[i]
    const vy = sim.y[i] - sim.py[i]
    const m = Math.hypot(vx, vy)
    const max = this.d * 2.2
    if (m > max) {
      sim.px[i] = sim.x[i] - (vx * max) / m
      sim.py[i] = sim.y[i] - (vy * max) / m
    }
  }

  private track(e: PointerEvent, x: number, y: number): PointerState {
    const now = performance.now()
    let p = this.pointers.get(e.pointerId)
    if (!p) {
      p = { id: e.pointerId, type: e.pointerType, x, y, simX: x, simY: y, vx: 0, vy: 0, lastT: now, down: false, grabbing: false }
      this.pointers.set(e.pointerId, p)
      return p
    }
    const dt = Math.max(1, now - p.lastT) / 1000
    const ivx = (x - p.x) / dt
    const ivy = (y - p.y) / dt
    p.vx = p.vx * 0.4 + ivx * 0.6
    p.vy = p.vy * 0.4 + ivy * 0.6
    p.x = x
    p.y = y
    p.lastT = now
    return p
  }

  /** Obstáculos (dedo/mouse) para o sub-passo k de n. */
  private obstacles(k: number, n: number, now: number): Obstacle[] {
    const out: Obstacle[] = []
    const strength = this.params.interactionStrength * (this.reduced ? 0.5 : 1)
    if (strength <= 0) return out
    for (const p of this.pointers.values()) {
      if (p.grabbing) continue
      const idle = (now - p.lastT) / 1000
      // mouse parado deixa de empurrar aos poucos; o dedo encostado continua
      let fade = 1
      if (!p.down || p.type === 'mouse') fade = 1 - smoothstep01((idle - 0.45) / 0.5)
      if (fade <= 0) continue
      const t0 = k / n
      const t1 = (k + 1) / n
      const radius = this.params.interactionRadius * (p.type === 'touch' ? 1.25 : 1) * (0.35 + 0.65 * fade)
      // decaimento da velocidade quando o ponteiro para
      const vDecay = idle > 0.06 ? Math.max(0, 1 - (idle - 0.06) * 8) : 1
      out.push({
        x0: p.simX + (p.x - p.simX) * t0,
        y0: p.simY + (p.y - p.simY) * t0,
        x1: p.simX + (p.x - p.simX) * t1,
        y1: p.simY + (p.y - p.simY) * t1,
        vx: p.vx * vDecay,
        vy: p.vy * vDecay,
        radius,
        strength: strength * fade,
      })
    }
    return out
  }

  // ----------------------------------------------------------------- laço

  start() {
    if (this.running || this.destroyed) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  private onVisibility = () => {
    if (document.hidden) this.stop()
    else this.start()
  }

  private onResize() {
    if (this.destroyed) return
    const r = this.container.getBoundingClientRect()
    const w = Math.round(r.width)
    const h = Math.round(r.height)
    if (w === this.W && h === this.H) return
    // largura mudou (girou o celular) ou a altura passou da cobertura: refaz
    if (w !== this.W || h * 1.02 > this.coverH) {
      if (!this.locked) this.build()
      return
    }
    this.H = h
    this.resizeCanvas()
  }

  private frame = (now: number) => {
    if (!this.running) return
    this.raf = requestAnimationFrame(this.frame)
    const t0 = performance.now()
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.acc += dt
    let n = Math.floor(this.acc / STEP)
    if (n > MAX_STEPS) {
      n = MAX_STEPS
      this.acc = 0
    } else this.acc -= n * STEP
    this.simulate(n, now)
    this.draw()
    this.measure(t0, dt, now)
  }

  /** Avança `n` passos fixos (usado também pelos testes). */
  simulate(n: number, now = performance.now()) {
    const p = this.params
    const cfg = {
      gravity: p.gravity,
      damping: p.damping,
      breeze: this.reduced ? 0 : p.breeze,
      minGap: this.d * 0.96,
    }
    const iterations = this.quality >= 2 ? 4 : 6
    for (let k = 0; k < n; k++) this.sim.step(STEP, cfg, this.obstacles(k, n, now), iterations)
    for (const ptr of this.pointers.values()) {
      ptr.simX = ptr.x
      ptr.simY = ptr.y
    }
  }

  private measure(t0: number, dt: number, now: number) {
    const work = performance.now() - t0
    this.workAvg = this.workAvg * 0.95 + work * 0.05
    if (dt > 0) this.fpsAvg = this.fpsAvg * 0.95 + (1 / dt) * 0.05
    this.frames++
    // aparelho sofrendo: baixa a resolução e depois a densidade (no máx. 2 vezes)
    if (this.frames > 90 && this.workAvg > 11 && this.quality < 2 && !this.locked) {
      this.quality++
      this.frames = 0
      this.workAvg = 6
      this.build()
    }
    if (this.onStats && now - this.statsT > 500) {
      this.statsT = now
      this.onStats(this.stats())
    }
  }

  stats(): PearlCurtainStats {
    return {
      fps: Math.round(this.fpsAvg),
      workMs: Math.round(this.workAvg * 10) / 10,
      strands: this.sim.strands,
      pearls: this.sim.strands * (this.sim.nodes - 1),
      dpr: Math.round(this.dpr * 100) / 100,
      qualityLevel: this.quality,
      pearlSize: Math.round(this.d * 10) / 10,
    }
  }

  // ---------------------------------------------------------------- desenho

  private draw() {
    const { ctx, sim, W, H, dpr, d } = this
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    const n = sim.nodes
    const layers = this.params.layers === 1 ? [1] : [0, 1]
    const cullPad = d * 1.2

    // 1. sombra macia dos fios no fundo (desenhada em 1/4 e ampliada = desfoque grátis)
    const s = this.sctx
    s.setTransform(0.25, 0, 0, 0.25, 0, 0)
    s.clearRect(0, 0, W, H)
    s.lineCap = 'butt'
    s.lineJoin = 'bevel'
    s.strokeStyle = 'rgb(58, 40, 26)'
    s.lineWidth = d * 0.95
    s.beginPath()
    for (let st = 0; st < sim.strands; st++) {
      if (this.offscreen(st, cullPad)) continue
      this.tracePath(s, st, 3) // um ponto a cada três basta para a sombra desfocada
    }
    s.stroke()
    ctx.save()
    ctx.globalAlpha = 0.2
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(this.shadow, d * 0.35, d * 0.7, this.shadow.width * 4, this.shadow.height * 4)
    ctx.restore()

    // 2. fios e pérolas, de trás para a frente
    const threadAlpha = clamp(this.params.threadOpacity, 0, 1)
    for (const layer of layers) {
      if (threadAlpha > 0) {
        ctx.beginPath()
        for (let st = 0; st < sim.strands; st++) {
          if (sim.layer[st] !== layer || this.offscreen(st, cullPad)) continue
          this.tracePath(ctx, st)
        }
        ctx.lineWidth = layer === 1 ? 0.75 : 0.6
        ctx.strokeStyle = layer === 1 ? `rgba(238, 226, 206, ${threadAlpha})` : `rgba(200, 186, 166, ${threadAlpha * 0.7})`
        ctx.stroke()
      }
      const atlas = this.atlas
      if (!atlas) continue
      // pérolas em pixels de tela, no tamanho em que foram assadas (sem reamostrar)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      const img = atlas.canvas as CanvasImageSource
      const { sx, sy, size } = atlas
      for (let st = 0; st < sim.strands; st++) {
        if (sim.layer[st] !== layer || this.offscreen(st, cullPad)) continue
        const off = st * n
        for (let j = 1; j < n; j++) {
          const i = off + j
          const x = sim.x[i]
          const y = sim.y[i]
          if (y > H + cullPad || x < -cullPad || x > W + cullPad || y < -cullPad) continue
          const k = this.sprite[i]
          const sz = size[k]
          ctx.drawImage(img, sx[k], sy[k], sz, sz, x * dpr - sz / 2, y * dpr - sz / 2, sz, sz)
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
  }

  private tracePath(c: CanvasRenderingContext2D, st: number, every = 1) {
    const { sim, H } = this
    const n = sim.nodes
    const off = st * n
    c.moveTo(sim.x[off], sim.y[off])
    for (let j = 1; j < n; j += every) {
      const i = off + j
      c.lineTo(sim.x[i], sim.y[i])
      if (sim.y[i] > H + 40) break
    }
  }

  /** fio inteiro fora da tela (útil durante a abertura) */
  private offscreen(st: number, pad: number) {
    const { sim, W } = this
    const n = sim.nodes
    const a = sim.x[st * n]
    const m = sim.x[st * n + (n >> 1)]
    const b = sim.x[st * n + n - 1]
    return (a < -pad && m < -pad && b < -pad) || (a > W + pad && m > W + pad && b > W + pad)
  }

  // ------------------------------------------------------------ limpeza

  destroy() {
    if (this.destroyed) return
    this.destroyed = true
    this.stop()
    window.clearTimeout(this.resizeTimer)
    const el = this.container
    el.removeEventListener('pointerdown', this.onDown)
    el.removeEventListener('pointermove', this.onMove)
    el.removeEventListener('pointerup', this.onUp)
    el.removeEventListener('pointercancel', this.onUp)
    el.removeEventListener('pointerleave', this.onLeave)
    el.removeEventListener('touchmove', this.onTouchMove)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.ro?.disconnect()
    this.pointers.clear()
    this.atlas = null
    // libera a memória de vídeo dos canvas
    this.canvas.width = this.canvas.height = 0
    this.shadow.width = this.shadow.height = 0
  }
}

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v
}

function smoothstep01(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/** aparelho modesto: poucos núcleos ou pouca memória */
function detectLowEnd() {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory ?? 4
  return cores <= 4 && mem <= 3
}
