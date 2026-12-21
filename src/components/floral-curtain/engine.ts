import 'pixi.js/unsafe-eval' // a CSP do site não libera eval(); este módulo troca o gerador de shaders do Pixi
import { Application, Assets, Container, Mesh, MeshGeometry, type Texture } from 'pixi.js'
import { FloralSimulation, hash, type BranchLayout, type Obstacle } from './rope'
import { ATLAS, BRANCHES, atlasUrls, type BranchArt } from './atlas'
import { createPetalTint, isNeutral } from './petalTint'
import { DEFAULT_PARAMS, STRUCTURAL_KEYS, type FloralCurtainParams, type FloralCurtainStats } from './types'

/**
 * Motor da cortina de glicínias (PixiJS / WebGL).
 *
 * - Cada ramo é uma corda Verlet (rope.ts) com NODES pontos.
 * - Cada ramo é desenhado como uma malha (faixa de triângulos) "esfolada" sobre
 *   esse esqueleto: a foto do ramo, recortada do atlas, acompanha a curva sem
 *   esticar (o comprimento da corda é fixo e a largura segue a normal).
 * - Três camadas: fundo (menor, desfocado, mais escuro e lento), meio (a
 *   principal, com sombra suave no jardim) e frente (maior, perto da câmera).
 * - Todas as malhas usam a mesma textura (atlas) e têm menos de 100 vértices:
 *   o Pixi junta tudo em poucas chamadas de desenho.
 */

const STEP = 1 / 120
const MAX_STEPS = 4
const NODES = 14
/** linhas da malha entre dois pontos do esqueleto (curva Catmull-Rom) */
const SUB = 3
const ROWS = (NODES - 1) * SUB + 1

interface PointerState {
  id: number
  type: string
  x: number
  y: number
  simX: number
  simY: number
  vx: number
  vy: number
  lastT: number
  down: boolean
  grabbing: boolean
}

interface BranchView {
  art: BranchArt
  mirror: boolean
  /** px CSS: largura total da foto do ramo na tela */
  width: number
  mesh: Mesh<MeshGeometry>
  shadow?: Mesh<MeshGeometry>
  geometry: MeshGeometry
}

export interface EngineOptions {
  reducedMotion?: boolean
  onStats?: (s: FloralCurtainStats) => void
  /** chamado quando as texturas carregaram e o primeiro quadro foi desenhado */
  onReady?: () => void
}

export class FloralCurtainEngine {
  params: FloralCurtainParams
  sim!: FloralSimulation
  private container: HTMLElement
  private canvas: HTMLCanvasElement
  private app: Application | null = null
  private reduced: boolean
  private onStats?: (s: FloralCurtainStats) => void
  private onReady?: () => void
  private textures: { sharp: Texture; soft: Texture; size: number } | null = null
  private stage = new Container()
  private tint: ReturnType<typeof createPetalTint> | null = null
  private layers: Container[] = []
  private shadowLayer = new Container()
  private views: BranchView[] = []
  private W = 0
  private H = 0
  private dpr = 1
  private quality = 0
  private pointers = new Map<number, PointerState>()
  private raf = 0
  private last = 0
  private acc = 0
  private running = false
  private destroyed = false
  private ready = false
  private ro?: ResizeObserver
  private resizeTimer = 0
  private workAvg = 0
  private fpsAvg = 60
  private frames = 0
  private statsT = 0
  private opening = { part: 0, slide: 0, kicked: false }
  private locked = false
  private camera = 1
  /** paralaxe: posição suavizada do ponteiro (-1 a 1) */
  private look = { x: 0, y: 0, tx: 0, ty: 0 }
  /** buffers reaproveitados para a curva de cada ramo */
  private cx = new Float32Array(ROWS)
  private cy = new Float32Array(ROWS)
  private ang = new Float32Array(ROWS)
  private tmp = new Float32Array(ROWS)

  constructor(container: HTMLElement, canvas: HTMLCanvasElement, params: Partial<FloralCurtainParams> = {}, opts: EngineOptions = {}) {
    this.container = container
    this.canvas = canvas
    this.params = { ...DEFAULT_PARAMS, ...params }
    this.reduced = !!opts.reducedMotion
    this.onStats = opts.onStats
    this.onReady = opts.onReady
    this.quality = detectLowEnd() ? 1 : 0
  }

  /** Cria o WebGL, carrega o atlas e começa. Rejeita se não houver WebGL. */
  async init() {
    // clientWidth: o tamanho de verdade, mesmo dentro de um celular de prévia reduzido por transform
    this.W = Math.max(1, this.container.clientWidth)
    this.H = Math.max(1, this.container.clientHeight)
    this.dpr = this.pickDpr()
    const app = new Application()
    await app.init({
      canvas: this.canvas,
      width: this.W,
      height: this.H,
      resolution: this.dpr,
      autoDensity: true,
      backgroundAlpha: 0,
      antialias: false,
      autoStart: false,
      sharedTicker: false,
      preference: 'webgl',
      powerPreference: 'high-performance',
    })
    if (this.destroyed) {
      app.destroy()
      return
    }
    app.ticker?.stop()
    this.app = app
    // atlas grande só onde faz diferença (tela densa e aparelho capaz)
    const big = this.quality === 0 && Math.max(this.W, this.H) * this.dpr > 1300
    const urls = atlasUrls(big)
    // a CSP do site não libera workers de blob: decodifica as imagens na thread principal
    Assets.setPreferences({ preferWorkers: false })
    const [sharp, soft] = await Promise.all([Assets.load<Texture>(urls.sharp), Assets.load<Texture>(urls.soft)])
    if (this.destroyed) return
    for (const t of [sharp, soft]) {
      t.source.scaleMode = 'linear'
      t.source.autoGenerateMipmaps = true
      t.source.updateMipmaps()
    }
    this.textures = { sharp, soft, size: big ? 4096 : 2048 }
    this.layers = [new Container(), new Container(), new Container()]
    this.stage.addChild(this.layers[0], this.shadowLayer, this.layers[1], this.layers[2])
    app.stage.addChild(this.stage)
    this.build()
    this.applyColor()
    this.bind()
    this.ready = true
    this.draw()
    app.render()
    this.onReady?.()
    this.start()
  }

  private pickDpr() {
    return Math.min(window.devicePixelRatio || 1, [2, 1.6, 1.3][this.quality] ?? 1)
  }

  // ---------------------------------------------------------------- montagem

  /** Distribui os ramos nas 3 camadas e cria as malhas. */
  private build() {
    const tex = this.textures
    if (!tex) return
    for (const v of this.views) {
      v.mesh.destroy()
      v.shadow?.destroy()
      v.geometry.destroy()
    }
    this.views = []
    const p = this.params
    const { W, H } = this
    const depth = clamp(p.depth, 0, 1)
    const density = clamp(p.flowerDensity, 0, 1)
    const len = clamp(p.branchLength, 0.4, 1.6)
    const q = this.quality

    // ramos mais cheios aparecem mais quando a densidade sobe
    const maxD = Math.max(...BRANCHES.map((b) => b.density))
    const weights = BRANCHES.map((b) => 1 + density * 2.2 * Math.pow(b.density / maxD, 2) - (1 - density) * 0.3 * (b.density / maxD))
    let pickSeed = 0
    let lastPick = -1
    const pick = () => {
      // sorteio estável e sem repetir o vizinho: evita padrões repetidos
      let total = 0
      for (let i = 0; i < weights.length; i++) total += i === lastPick ? 0 : weights[i]
      let r = hash(++pickSeed * 3.77 + 0.11) * total
      for (let i = 0; i < weights.length; i++) {
        if (i === lastPick) continue
        r -= weights[i]
        if (r <= 0) return (lastPick = i)
      }
      return (lastPick = weights.length - 1)
    }

    const layout: BranchLayout[] = []
    const looks: { art: BranchArt; mirror: boolean; width: number }[] = []
    const avgAspect = BRANCHES.reduce((s, b) => s + b.w / b.h, 0) / BRANCHES.length
    const scaleOf = [1 - 0.42 * depth, 1, 1 + 0.45 * depth]
    const add = (layer: 0 | 1 | 2, x: number, lenFrac: number, seed: number) => {
      const art = BRANCHES[pick()]
      const length = H * len * lenFrac * scaleOf[layer] * (0.9 + 0.2 * hash(seed + 4.2))
      const width = (art.w / art.h) * length
      // o talo fica acima da tela: o alto da cortina é só flor
      const anchorY = -length * (0.1 + 0.2 * hash(seed + 8.9)) - (layer === 0 ? H * 0.04 : 0)
      const coreHalf = width * 0.34
      layout.push({ x, y: anchorY, length, halfWidth: coreHalf, layer })
      looks.push({ art, mirror: hash(seed + 1.7) > 0.5, width })
    }

    // camada do meio: a principal
    const midLen = 0.86
    const midWidth = avgAspect * H * len * midLen
    const spacingMid = Math.max(22, midWidth * (0.62 - 0.36 * density))
    let nMid = p.branchCount === 'auto' ? Math.ceil((W + midWidth * 0.5) / spacingMid) + 1 : Math.max(1, Math.round(p.branchCount))
    nMid = Math.min(nMid, 60)
    const gapMid = (W + midWidth * 0.6) / nMid
    for (let k = 0; k < nMid; k++) {
      const x = -midWidth * 0.3 + gapMid * (k + 0.5) + (hash(k * 2.31 + 0.5) - 0.5) * gapMid * 0.5
      // comprimentos variados: alguns terminam no meio da tela, outros passam do fim
      const lf = midLen * (0.7 + 0.6 * hash(k * 5.17 + 2.2))
      add(1, x, lf, k * 13.1)
    }
    // fundo: mais ramos, menores, entre os do meio
    const nBack = Math.min(90, Math.round(nMid * (1.3 + 0.6 * density) * [1, 0.75, 0.55][q]))
    const gapBack = (W + 40) / nBack
    for (let k = 0; k < nBack; k++) {
      const x = -20 + gapBack * (k + 0.5) + (hash(k * 7.7 + 1.1) - 0.5) * gapBack * 0.8
      add(0, x, 0.85 + 0.6 * hash(k * 3.3 + 9.9), 500 + k * 11.3)
    }
    // frente: poucos ramos grandes nas laterais, emoldurando (não cobrem o monograma)
    const nFront = depth < 0.05 ? 0 : W < 520 ? 2 : 4
    for (let k = 0; k < nFront; k++) {
      const left = k % 2 === 0
      const t = Math.floor(k / 2)
      // no celular ficam mais para fora: só a borda do cacho aparece
      const edge = W < 520 ? -W * 0.12 : -W * 0.02
      const x = left ? edge + t * W * 0.1 + hash(k + 70) * W * 0.04 : W - edge - t * W * 0.1 - hash(k + 80) * W * 0.04
      add(2, x, (W < 520 ? 0.5 : 0.62) + 0.3 * hash(k * 9.1 + 3), 900 + k * 17.7)
    }

    this.sim = new FloralSimulation(layout, NODES)
    // deixa a cortina já assentada (sem "cair" na primeira vez)
    for (let i = 0; i < 40; i++)
      this.sim.step(STEP, { gravity: p.gravity, damping: 0.2, breeze: 0, elasticity: p.elasticity }, [], 4)

    // malhas: mesma ordem dos ramos na simulação
    const lighting = clamp(p.lighting, 0.3, 1.8)
    for (let s = 0; s < layout.length; s++) {
      const L = layout[s].layer
      const { art, mirror, width } = looks[s]
      // o fundo e (com profundidade alta) a frente usam o atlas desfocado
      const texture = L === 0 && depth > 0.12 ? tex.soft : L === 2 && depth > 0.45 ? tex.soft : tex.sharp
      const geometry = makeGeometry(art, mirror)
      const mesh = new Mesh({ geometry, texture })
      mesh.tint = layerTint(L, lighting, depth, hash(s * 1.37))
      if (L === 0) mesh.alpha = 0.92
      this.layers[L].addChild(mesh)
      let shadow: Mesh<MeshGeometry> | undefined
      if (L === 1 && q < 2) {
        shadow = new Mesh({ geometry, texture: tex.soft })
        shadow.tint = 0x0b1a10
        shadow.alpha = 0.28
        this.shadowLayer.addChild(shadow)
      }
      this.views.push({ art, mirror, width, mesh, shadow, geometry })
    }
    this.shadowLayer.position.set(6, 11)
    this.opening.kicked = false
    if (this.opening.slide > 0 || this.opening.part > 0) this.applyOpening()
  }

  /** Atualiza parâmetros. Os estruturais remontam a cortina. */
  setParams(next: Partial<FloralCurtainParams>) {
    const prev = this.params
    this.params = { ...prev, ...next }
    if (!this.ready) return
    const structural = STRUCTURAL_KEYS.some((k) => JSON.stringify(prev[k]) !== JSON.stringify(this.params[k]))
    if (prev.flowerColor !== this.params.flowerColor || prev.colorStrength !== this.params.colorStrength) this.applyColor()
    if (structural && !this.locked) this.build()
    else if (prev.lighting !== this.params.lighting) {
      const L = clamp(this.params.lighting, 0.3, 1.8)
      this.views.forEach((v, s) => (v.mesh.tint = layerTint(this.sim.layer[s], L, this.params.depth, hash(s * 1.37))))
    }
  }

  /** Cor das pétalas: um filtro na cortina inteira, só quando não é o branco natural. */
  private applyColor() {
    const { flowerColor, colorStrength } = this.params
    if (isNeutral(flowerColor, colorStrength)) {
      this.stage.filters = null
      return
    }
    this.tint ??= createPetalTint()
    this.tint.set(flowerColor, clamp(colorStrength, 0, 1))
    if (!this.stage.filters?.length) this.stage.filters = [this.tint.filter]
  }

  // --------------------------------------------------------------- abertura

  /**
   * Estado da abertura (o GSAP do componente anima estes valores):
   *  - part (0 a 1): os ramos do centro se afastam;
   *  - slide (0 a 1): as metades vão para as laterais, o centro primeiro;
   *  - camera (1 a ~1,15): aproximação, como quem entra no jardim.
   * Só o ponto de fixação se move: o balanço é da física.
   */
  setOpening(part: number, slide: number, camera = 1) {
    this.opening.part = part
    this.opening.slide = slide
    this.camera = camera
    this.locked = part > 0 || slide > 0
    if (part > 0 && !this.opening.kicked) {
      this.opening.kicked = true
      this.kickFromCenter()
    }
    this.applyOpening()
  }

  private applyOpening() {
    if (!this.sim) return
    const { sim, W } = this
    const { part, slide } = this.opening
    const c = W / 2
    for (let s = 0; s < sim.branches; s++) {
      const rest = sim.restX[s]
      const dx = rest - c
      const side = dx < 0 ? -1 : 1
      const nd = Math.min(1, Math.abs(dx) / c)
      const L = sim.layer[s]
      const margin = sim.halfWidth[s] * 2.4 + W * 0.05
      const partOff = side * W * (0.08 + 0.03 * L) * part * Math.pow(1 - nd, 1.2)
      // a frente abre um pouco antes (está mais perto), o fundo um pouco depois
      const delay = 0.35 * nd + (L === 0 ? 0.06 : L === 2 ? -0.04 : 0)
      const ps = smoothstep01((slide - delay) / 0.62)
      const out = c + side * (c + margin + Math.abs(dx) * 0.3)
      sim.anchorX[s] = (rest + partOff) * (1 - ps) + out * ps
    }
  }

  private kickFromCenter() {
    if (this.reduced) return
    const { sim, W } = this
    const c = W / 2
    for (let s = 0; s < sim.branches; s++) {
      const dx = sim.restX[s] - c
      const side = dx < 0 ? -1 : 1
      const nd = Math.min(1, Math.abs(dx) / c)
      const k = Math.pow(1 - nd, 2) * 3 * side
      for (let j = 1; j < sim.nodes; j++) {
        const i = s * sim.nodes + j
        sim.px[i] -= k * (j / sim.nodes) * (0.7 + 0.6 * hash(i))
      }
    }
  }

  /** A cortina já saiu da tela? (o componente encerra a física) */
  isClear() {
    if (!this.sim) return true
    const { sim, W } = this
    const n = sim.nodes
    for (let s = 0; s < sim.branches; s++) {
      const half = this.views[s]?.width ?? 0
      for (let j = 0; j < n; j += 3) {
        const x = sim.x[s * n + j]
        if (x + half * 0.5 > 0 && x - half * 0.5 < W) return false
      }
    }
    return true
  }

  // ------------------------------------------------------------- ponteiro

  private bind() {
    const el = this.container
    el.addEventListener('pointerdown', this.onDown)
    el.addEventListener('pointermove', this.onMove)
    el.addEventListener('pointerup', this.onUp)
    el.addEventListener('pointercancel', this.onUp)
    el.addEventListener('pointerleave', this.onLeave)
    el.addEventListener('touchmove', this.onTouchMove, { passive: false })
    document.addEventListener('visibilitychange', this.onVisibility)
    this.ro = new ResizeObserver(() => {
      window.clearTimeout(this.resizeTimer)
      this.resizeTimer = window.setTimeout(() => this.onResize(), 140)
    })
    this.ro.observe(el)
  }

  private local(e: PointerEvent) {
    const r = this.container.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * this.W) / (r.width || 1), y: ((e.clientY - r.top) * this.H) / (r.height || 1) }
  }

  private onTouchMove = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault()
  }

  private onDown = (e: PointerEvent) => {
    const onControl = (e.target as Element | null)?.closest?.('button, a, input, select, [data-floral-ignore]')
    const { x, y } = this.local(e)
    const p = this.track(e, x, y)
    p.down = true
    if (onControl || !this.sim) return
    if (e.pointerType === 'mouse' && e.button === 0) {
      const idx = this.sim.nearest(x, y, this.params.interactionRadius * 1.2)
      if (idx >= 0) {
        p.grabbing = true
        this.sim.setGrab(idx, x, y)
        this.container.setPointerCapture?.(e.pointerId)
        this.container.dataset.grabbing = 'true'
      }
    }
  }

  private onMove = (e: PointerEvent) => {
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    const last = list.length ? list[list.length - 1] : e
    const { x, y } = this.local(last)
    const p = this.track(e, x, y)
    if (p.grabbing && this.sim && this.sim.grabbed >= 0) this.sim.setGrab(this.sim.grabbed, x, y)
    this.look.tx = clamp((x / Math.max(1, this.W)) * 2 - 1, -1, 1)
    this.look.ty = clamp((y / Math.max(1, this.H)) * 2 - 1, -1, 1)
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
    if (p?.grabbing) return
    this.pointers.delete(e.pointerId)
    this.look.tx = 0
    this.look.ty = 0
  }

  private release() {
    const { sim } = this
    const i = sim.grabbed
    sim.setGrab(-1)
    delete this.container.dataset.grabbing
    if (i < 0) return
    const vx = sim.x[i] - sim.px[i]
    const vy = sim.y[i] - sim.py[i]
    const m = Math.hypot(vx, vy)
    const max = 16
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
    p.vx = p.vx * 0.4 + ((x - p.x) / dt) * 0.6
    p.vy = p.vy * 0.4 + ((y - p.y) / dt) * 0.6
    p.x = x
    p.y = y
    p.lastT = now
    return p
  }

  private obstacles(k: number, n: number, now: number): Obstacle[] {
    const out: Obstacle[] = []
    const strength = this.params.interactionStrength * (this.reduced ? 0.5 : 1)
    if (strength <= 0) return out
    for (const p of this.pointers.values()) {
      if (p.grabbing) continue
      const idle = (now - p.lastT) / 1000
      let fade = 1
      if (!p.down || p.type === 'mouse') fade = 1 - smoothstep01((idle - 0.45) / 0.5)
      if (fade <= 0) continue
      const t0 = k / n
      const t1 = (k + 1) / n
      const vDecay = idle > 0.06 ? Math.max(0, 1 - (idle - 0.06) * 8) : 1
      out.push({
        x0: p.simX + (p.x - p.simX) * t0,
        y0: p.simY + (p.y - p.simY) * t0,
        x1: p.simX + (p.x - p.simX) * t1,
        y1: p.simY + (p.y - p.simY) * t1,
        vx: p.vx * vDecay,
        vy: p.vy * vDecay,
        radius: this.params.interactionRadius * (p.type === 'touch' ? 1.2 : 1) * (0.35 + 0.65 * fade),
        strength: strength * fade,
      })
    }
    return out
  }

  // ----------------------------------------------------------------- laço

  start() {
    if (this.running || this.destroyed || !this.ready) return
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
    if (this.destroyed || !this.app) return
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (w === this.W && h === this.H) return
    const widthChanged = w !== this.W
    const bigChange = Math.abs(h - this.H) > this.H * 0.15
    this.W = w
    this.H = h
    this.app.renderer.resize(w, h)
    // girou o celular ou mudou muito: remonta (a barra do Safari só muda a altura um pouco)
    if ((widthChanged || bigChange) && !this.locked) this.build()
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
    this.draw(dt)
    this.app?.render()
    this.measure(t0, dt, now)
  }

  /** Avança `n` passos fixos (usado também pelos testes). */
  simulate(n: number, now = performance.now()) {
    if (!this.sim) return
    const p = this.params
    const cfg = { gravity: p.gravity, damping: p.damping, breeze: this.reduced ? 0 : p.breeze, elasticity: p.elasticity }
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
    // aparelho sofrendo: baixa a resolução, depois o fundo e a sombra (no máx. 2 vezes)
    if (this.frames > 120 && (this.workAvg > 11 || this.fpsAvg < 42) && this.quality < 2 && !this.locked) {
      this.quality++
      this.frames = 0
      this.workAvg = 6
      this.fpsAvg = 60
      this.dpr = this.pickDpr()
      if (this.app) {
        this.app.renderer.resolution = this.dpr
        this.app.renderer.resize(this.W, this.H)
      }
      this.build()
    }
    if (this.onStats && now - this.statsT > 500) {
      this.statsT = now
      this.onStats(this.stats())
    }
  }

  stats(): FloralCurtainStats {
    const count: [number, number, number] = [0, 0, 0]
    if (this.sim) for (let s = 0; s < this.sim.branches; s++) count[this.sim.layer[s]]++
    return {
      fps: Math.round(this.fpsAvg),
      workMs: Math.round(this.workAvg * 10) / 10,
      branches: count,
      dpr: Math.round(this.dpr * 100) / 100,
      qualityLevel: this.quality,
      atlas: this.textures?.size ?? 0,
      renderer: this.app ? (this.app.renderer.name ?? 'webgl') : 'nenhum',
    }
  }

  // ---------------------------------------------------------------- desenho

  /** Atualiza as malhas a partir dos esqueletos e a câmera/paralaxe. */
  private draw(dt = 0) {
    const { sim, W, H } = this
    if (!sim) return
    // paralaxe suave: o fundo anda menos que a frente (dá a sensação de profundidade)
    const k = 1 - Math.exp(-dt * 3)
    this.look.x += (this.look.tx - this.look.x) * k
    this.look.y += (this.look.ty - this.look.y) * k
    const d = clamp(this.params.depth, 0, 1) * (this.reduced ? 0 : 1)
    const par = [-6, 0, 14]
    this.layers.forEach((l, i) => l.position.set(-this.look.x * par[i] * d, -this.look.y * par[i] * d * 0.4))
    this.shadowLayer.position.set(6 - this.look.x * 2 * d, 11)
    // câmera: aproxima pelo centro
    const cam = this.camera
    this.stage.scale.set(cam)
    this.stage.position.set((W / 2) * (1 - cam), (H / 2) * (1 - cam))

    const n = sim.nodes
    const { cx, cy } = this
    for (let s = 0; s < this.views.length; s++) {
      const v = this.views[s]
      const base = s * n
      // fora da tela inteira: nem atualiza
      const ax = sim.x[base]
      const tx = sim.x[base + n - 1]
      const half = v.width
      const visible = !(Math.max(ax, tx) + half < -40 || Math.min(ax, tx) - half > W + 40)
      v.mesh.visible = visible
      if (v.shadow) v.shadow.visible = visible
      if (!visible) continue
      // curva Catmull-Rom pelo esqueleto
      let r = 0
      for (let j = 0; j < n - 1; j++) {
        const i1 = base + j
        const i0 = j > 0 ? i1 - 1 : i1
        const i2 = i1 + 1
        const i3 = j + 2 < n ? i1 + 2 : i2
        for (let u = 0; u < SUB; u++) {
          const t = u / SUB
          cx[r] = catmull(sim.x[i0], sim.x[i1], sim.x[i2], sim.x[i3], t)
          cy[r] = catmull(sim.y[i0], sim.y[i1], sim.y[i2], sim.y[i3], t)
          r++
        }
      }
      cx[r] = sim.x[base + n - 1]
      cy[r] = sim.y[base + n - 1]
      const pos = v.geometry.positions
      const anchor = v.mirror ? 1 - v.art.anchor : v.art.anchor
      const left = v.width * anchor
      const right = v.width * (1 - anchor)
      // ângulo do ramo em cada linha (0 = pendendo reto para baixo)
      const ang = this.ang
      for (let i = 0; i < ROWS; i++) {
        const a = i > 0 ? i - 1 : i
        const b = i < ROWS - 1 ? i + 1 : i
        ang[i] = Math.atan2(cx[b] - cx[a], cy[b] - cy[a])
      }
      // suaviza e limita a curvatura da malha: com a foto mais larga que o
      // passo do esqueleto, uma curva fechada dobraria as pétalas por dentro
      smooth(ang, this.tmp, 3)
      smooth(ang, this.tmp, 3)
      const rowLen = sim.seg[s] / SUB
      const maxStep = (rowLen / Math.max(left, right, 1)) * 0.7
      for (let i = 1; i < ROWS; i++) {
        const d = ang[i] - ang[i - 1]
        if (d > maxStep) ang[i] = ang[i - 1] + maxStep
        else if (d < -maxStep) ang[i] = ang[i - 1] - maxStep
      }
      for (let i = 0; i < ROWS; i++) {
        // normal "para a direita" do ramo; a foto gira um pouco menos que o eixo
        const a = ang[i] * 0.85
        const nx = Math.cos(a)
        const ny = -Math.sin(a)
        const o = i * 4
        pos[o] = cx[i] - nx * left
        pos[o + 1] = cy[i] - ny * left
        pos[o + 2] = cx[i] + nx * right
        pos[o + 3] = cy[i] + ny * right
      }
      v.geometry.getBuffer('aPosition').update()
    }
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
    for (const v of this.views) v.geometry.destroy()
    this.views = []
    // libera a GPU (as texturas ficam no cache do Pixi para reabrir rápido)
    this.app?.destroy({ removeView: false }, { children: true })
    this.app = null
  }
}

/** Malha de um ramo: ROWS linhas x 2 colunas; uv recortado do atlas (espelhado ou não). */
function makeGeometry(art: BranchArt, mirror: boolean) {
  const positions = new Float32Array(ROWS * 4)
  const uvs = new Float32Array(ROWS * 4)
  const indices = new Uint32Array((ROWS - 1) * 6)
  const [AW, AH] = ATLAS
  const u0 = art.x / AW
  const u1 = (art.x + art.w) / AW
  for (let i = 0; i < ROWS; i++) {
    const v = (art.y + (art.h * i) / (ROWS - 1)) / AH
    uvs[i * 4] = mirror ? u1 : u0
    uvs[i * 4 + 1] = v
    uvs[i * 4 + 2] = mirror ? u0 : u1
    uvs[i * 4 + 3] = v
  }
  for (let i = 0; i < ROWS - 1; i++) {
    const a = i * 2
    const o = i * 6
    indices[o] = a
    indices[o + 1] = a + 1
    indices[o + 2] = a + 2
    indices[o + 3] = a + 1
    indices[o + 4] = a + 3
    indices[o + 5] = a + 2
  }
  return new MeshGeometry({ positions, uvs, indices })
}

/**
 * Cor de cada camada (multiplica a foto): o fundo fica mais escuro e
 * esverdeado (luz filtrada pelas folhas), a frente um pouco mais quente.
 * Uma variação pequena por ramo evita que todos tenham o mesmo tom.
 */
function layerTint(layer: number, lighting: number, depth: number, jitter: number) {
  const j = (jitter - 0.5) * 0.06
  const base = layer === 0 ? [0.6, 0.68, 0.6] : layer === 1 ? [0.95, 0.95, 0.92] : [0.92, 0.9, 0.86]
  const fade = layer === 0 ? 1 - 0.25 * depth : 1
  const c = base.map((v, i) => clamp((v * fade + j + (i === 2 ? -0.01 : 0)) * lighting, 0, 1))
  return (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255)
}

/** média móvel (raio r) in-place, com as pontas repetidas */
function smooth(a: Float32Array, tmp: Float32Array, r: number) {
  const n = a.length
  tmp.set(a)
  for (let i = 0; i < n; i++) {
    let sum = 0
    for (let k = -r; k <= r; k++) sum += tmp[k + i < 0 ? 0 : k + i >= n ? n - 1 : k + i]
    a[i] = sum / (2 * r + 1)
  }
}

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v
}

function smoothstep01(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

function detectLowEnd() {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory ?? 4
  return cores <= 4 && mem <= 3
}
