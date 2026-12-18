import 'pixi.js/unsafe-eval' // a CSP do site não libera eval(); este módulo troca o gerador de shaders do Pixi
import { Application, Assets, Container, Geometry, Graphics, Mesh, MeshRope, Point, Rectangle, Sprite, Texture, type Shader } from 'pixi.js'
import { ClothPanel, type ClothPointer } from './cloth'
import { createFabricShader, hexToRgb, luminance } from './fabricShader'
import { DEFAULT_FABRIC_PARAMS, FABRIC_STRUCTURAL_KEYS, type FabricCurtainParams, type FabricCurtainStats } from './types'
import veludoUrl from './assets/veludo.webp?url'
import varaoUrl from './assets/varao.webp?url'
import borlaUrl from './assets/borla.webp?url'
import lacoUrl from './assets/laco.webp?url'
import cordaoUrl from './assets/cordao.webp?url'

/**
 * Motor da cortina de tecido (PixiJS / WebGL).
 *
 * - Duas metades de pano (cloth.ts), cada uma uma grade Verlet presa nas
 *   argolas do varão. Cada metade é UMA malha com a foto plana do tecido; o
 *   shader (fabricShader.ts) desenha as dobras e a luz.
 * - Na abertura as argolas correm pelo varão para as laterais (a da frente
 *   primeiro, puxando as outras) e a abraçadeira prende o pano na lateral.
 * - Varão, argolas, borla e laço são fotos recortadas (fundo verde removido).
 */

const STEP = 1 / 120
const MAX_STEPS = 4
const ROWS = 34

/** cor média e luminância média de cada foto de tecido (calculadas na preparação) */
const FABRICS = {
  veludo: {
    url: veludoUrl,
    mean: [0.222, 0.041, 0.068] as [number, number, number],
    tile: 380,
    gain: 1.75,
  },
}

/** recortes da foto do varão (1600 x 135): ponteira esquerda, cano, ponteira direita */
const ROD = {
  left: [0, 330],
  pipe: [430, 1170],
  right: [1270, 1600],
  centerY: 67,
  thick: 45,
  h: 135,
}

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
}

interface PanelView {
  cloth: ClothPanel
  side: -1 | 1
  geometry: Geometry
  mesh: Mesh<Geometry, Shader>
  shader: Shader
  closedX: Float32Array
  stackX: Float32Array
  rings: Sprite[]
  tieX: number
  tie?: {
    rope?: MeshRope
    ropeBox?: Container
    ropePts?: Point[]
    tassel?: Sprite
    bow?: Sprite
    swing: number
    lastX: number
  }
}

export interface FabricEngineOptions {
  reducedMotion?: boolean
  onStats?: (s: FabricCurtainStats) => void
  onReady?: () => void
}

export class FabricCurtainEngine {
  params: FabricCurtainParams
  panels: PanelView[] = []
  private container: HTMLElement
  private canvas: HTMLCanvasElement
  private app: Application | null = null
  private reduced: boolean
  private onStats?: (s: FabricCurtainStats) => void
  private onReady?: () => void
  private tex: Record<'fabric' | 'rod' | 'tassel' | 'bow' | 'cord' | 'ring', Texture> | null = null
  private stage = new Container()
  private clothLayer = new Container()
  private rodLayer = new Container()
  private ringLayer = new Container()
  private tieLayer = new Container()
  private W = 0
  private H = 0
  private dpr = 1
  private quality = 0
  private pointers = new Map<number, PointerState>()
  private raf = 0
  private last = 0
  private acc = 0
  private time = 0
  private running = false
  private destroyed = false
  private ready = false
  private ro?: ResizeObserver
  private resizeTimer = 0
  private workAvg = 0
  private fpsAvg = 60
  private frames = 0
  private statsT = 0
  private opening = { slide: 0, tie: 0 }
  private locked = false
  private camera = 1
  private layout = { rodY: 0, pipe: 12, ringR: 11, pinY: 0, length: 0 }

  constructor(container: HTMLElement, canvas: HTMLCanvasElement, params: Partial<FabricCurtainParams> = {}, opts: FabricEngineOptions = {}) {
    this.container = container
    this.canvas = canvas
    this.params = { ...DEFAULT_FABRIC_PARAMS, ...params }
    this.reduced = !!opts.reducedMotion
    this.onStats = opts.onStats
    this.onReady = opts.onReady
    this.quality = detectLowEnd() ? 1 : 0
  }

  async init() {
    const rect = this.container.getBoundingClientRect()
    this.W = Math.max(1, Math.round(rect.width))
    this.H = Math.max(1, Math.round(rect.height))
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
    Assets.setPreferences({ preferWorkers: false })
    const fabric = FABRICS[this.params.fabric] ?? FABRICS.veludo
    const [fab, rod, tassel, bow, cord] = await Promise.all([fabric.url, varaoUrl, borlaUrl, lacoUrl, cordaoUrl].map((u) => Assets.load<Texture>(u)))
    if (this.destroyed) return
    fab.source.style.addressMode = 'mirror-repeat'
    fab.source.style.update()
    for (const t of [fab, rod, tassel, bow, cord]) {
      t.source.scaleMode = 'linear'
      t.source.autoGenerateMipmaps = true
      t.source.updateMipmaps()
    }
    this.tex = {
      fabric: fab,
      rod,
      tassel,
      bow,
      cord,
      ring: this.makeRingTexture(app),
    }
    this.stage.addChild(this.clothLayer, this.rodLayer, this.ringLayer, this.tieLayer)
    app.stage.addChild(this.stage)
    this.build()
    this.bind()
    this.ready = true
    this.draw(0)
    app.render()
    this.onReady?.()
    this.start()
  }

  private pickDpr() {
    return Math.min(window.devicePixelRatio || 1, [2, 1.6, 1.3][this.quality] ?? 1)
  }

  /** argola de latão desenhada (anel visto de frente, com luz no alto) */
  private makeRingTexture(app: Application) {
    const g = new Graphics()
    const R = 32
    g.circle(R + 4, R + 4, R).stroke({ width: 9, color: 0x5a4320 })
    g.circle(R + 4, R + 4, R).stroke({ width: 6.5, color: 0xa8833f })
    g.arc(R + 4, R + 4, R, Math.PI * 1.05, Math.PI * 1.75).stroke({
      width: 3,
      color: 0xf3dc9a,
    })
    g.arc(R + 4, R + 4, R, Math.PI * 0.15, Math.PI * 0.6).stroke({
      width: 2,
      color: 0x3d2c12,
      alpha: 0.8,
    })
    const t = app.renderer.generateTexture({ target: g, resolution: 2 })
    g.destroy()
    return t
  }

  // ---------------------------------------------------------------- montagem

  private build() {
    const tex = this.tex
    if (!tex) return
    for (const v of this.panels) {
      v.mesh.destroy()
      v.geometry.destroy()
      v.shader.destroy()
    }
    this.panels = []
    this.clothLayer.removeChildren()
    this.rodLayer.removeChildren().forEach((c) => c.destroy())
    this.ringLayer.removeChildren().forEach((c) => c.destroy())
    this.tieLayer.removeChildren().forEach((c) => c.destroy())

    const { W, H } = this
    const p = this.params
    const pipe = clamp(Math.min(W, H) * 0.03, 10, 17)
    const ringR = pipe * 0.95
    const rodY = Math.round(Math.max(28, H * 0.05))
    const pinY = rodY + ringR * 0.85
    const length = H - pinY + H * 0.04
    this.layout = { rodY, pipe, ringR, pinY, length }

    const overlap = W * 0.015
    // o pano passa da borda da tela (o dedo pode empurrá-lo sem mostrar a parede)
    const ext = W * 0.08
    // quanto da cortina presa fica para fora da tela
    const edge = W * 0.03
    const halfW = W / 2 + overlap + ext
    const cols = Math.round(clamp(halfW / 15, 14, 30))
    // no celular a cortina presa fica mais larga (senão vira uma tira na borda)
    const stackW = W < 600 ? Math.max(70, W * 0.2) : Math.max(90, W * 0.12)
    const fabric = FABRICS[p.fabric] ?? FABRICS.veludo

    const sides: (-1 | 1)[] = [1, -1] // a direita primeiro: a esquerda fica por cima no meio
    for (const side of sides) {
      const left = side < 0 ? -ext : W / 2 - overlap
      const right = side < 0 ? W / 2 + overlap : W + ext
      const cloth = new ClothPanel(cols, ROWS, left, right, pinY, length, side < 0 ? 0 : 2.7)
      const closedX = new Float32Array(cloth.pinX)
      const stackX = new Float32Array(cols)
      for (let c = 0; c < cols; c++) {
        const t = c / (cols - 1)
        stackX[c] = side < 0 ? -edge + t * stackW : W + edge - (1 - t) * stackW
      }
      const geometry = makeGeometry(cols, ROWS)
      const shader = createFabricShader(tex.fabric)
      const u = shader.resources.fabric.uniforms
      const clothW = cloth.restDx * (cols - 1)
      u.uTexRepeat[0] = clothW / fabric.tile
      u.uTexRepeat[1] = length / fabric.tile
      u.uPhase = side < 0 ? 0.4 : 2.1
      u.uInner = side < 0 ? 1 : 0
      const mesh = new Mesh<Geometry, Shader>({ geometry, shader })
      this.clothLayer.addChild(mesh)
      // argolas: uma a cada 3 colunas
      const rings: Sprite[] = []
      for (let c = 0; c < cols; c += 3) {
        const s = new Sprite(tex.ring)
        s.anchor.set(0.5)
        s.scale.set((ringR * 2.15) / tex.ring.width)
        this.ringLayer.addChild(s)
        rings.push(s)
      }
      const tieX = side < 0 ? -edge + stackW * 0.62 + W * 0.015 : W + edge - stackW * 0.62 - W * 0.015
      const view: PanelView = {
        cloth,
        side,
        geometry,
        mesh,
        shader,
        closedX,
        stackX,
        rings,
        tieX,
      }
      if (p.tieback !== 'nenhum') view.tie = this.makeTie(p.tieback, side)
      this.panels.push(view)
    }
    if (p.rod === 'dourado') this.makeRod(pipe, rodY)
    this.applyLook()
    // assenta o pano (sem "cair" na primeira vez)
    for (let i = 0; i < 60; i++) this.stepAll(STEP, 0)
    if (this.opening.slide > 0 || this.opening.tie > 0) this.applyOpening()
  }

  private makeRod(pipe: number, rodY: number) {
    const t = this.tex!.rod
    const s = pipe / ROD.thick
    const piece = (a: number, b: number) =>
      new Texture({
        source: t.source,
        frame: new Rectangle(a, 0, b - a, ROD.h),
      })
    const left = new Sprite(piece(ROD.left[0], ROD.left[1]))
    const right = new Sprite(piece(ROD.right[0], ROD.right[1]))
    const mid = new Sprite(piece(ROD.pipe[0], ROD.pipe[1]))
    for (const sp of [left, mid, right]) {
      sp.anchor.set(0, ROD.centerY / ROD.h)
      sp.scale.set(s)
      sp.y = rodY
    }
    const lw = (ROD.left[1] - ROD.left[0]) * s
    const rw = (ROD.right[1] - ROD.right[0]) * s
    // no celular a ponteira fica meio para fora da tela
    const hide = this.W < 600 ? 0.38 : 0.12
    left.x = -lw * hide
    right.x = this.W - rw * (1 - hide)
    mid.x = left.x + lw - 1
    mid.width = right.x - mid.x + 1
    this.rodLayer.addChild(mid, left, right)
  }

  private makeTie(kind: 'borla' | 'laco', side: -1 | 1): PanelView['tie'] {
    const tex = this.tex!
    const { H } = this
    if (kind === 'laco') {
      const bow = new Sprite(tex.bow)
      bow.anchor.set(0.5, 0.21)
      bow.alpha = 0
      this.tieLayer.addChild(bow)
      return { bow, swing: 0, lastX: 0 }
    }
    const ropePts = Array.from({ length: 10 }, () => new Point())
    const rope = new MeshRope({ texture: tex.cord, points: ropePts })
    const ropeBox = new Container()
    ropeBox.addChild(rope)
    ropeBox.alpha = 0
    const tassel = new Sprite(tex.tassel)
    tassel.anchor.set(0.5, 0.06)
    const th = clamp(H * 0.19, 96, 200)
    tassel.scale.set(th / tex.tassel.height)
    if (side > 0) tassel.scale.x *= -1
    tassel.alpha = 0
    this.tieLayer.addChild(tassel, ropeBox)
    return { rope, ropeBox, ropePts, tassel, swing: 0, lastX: 0 }
  }

  private applyLook() {
    const p = this.params
    const fabric = FABRICS[p.fabric] ?? FABRICS.veludo
    const rgb = p.color === 'original' ? null : hexToRgb(p.color)
    for (const v of this.panels) {
      const u = v.shader.resources.fabric.uniforms
      const c = rgb ?? fabric.mean
      u.uFabricColor[0] = c[0]
      u.uFabricColor[1] = c[1]
      u.uFabricColor[2] = c[2]
      u.uMeanLum = luminance(fabric.mean)
      u.uGain = rgb ? 1 : fabric.gain
      u.uFolds = clamp(p.folds, 2, 30)
      u.uFoldDepth = clamp(p.foldDepth, 0, 2)
      u.uSheen = clamp(p.sheen, 0, 2)
      u.uLight = clamp(p.lighting, 0.3, 1.8)
    }
  }

  setParams(next: Partial<FabricCurtainParams>) {
    const prev = this.params
    this.params = { ...prev, ...next }
    if (!this.ready) return
    const structural = FABRIC_STRUCTURAL_KEYS.some((k) => prev[k] !== this.params[k])
    if (structural && !this.locked) this.build()
    else this.applyLook()
  }

  // --------------------------------------------------------------- abertura

  /**
   * Estado da abertura (o GSAP do componente anima estes valores):
   *  - slide (0 a 1): as argolas correm para as laterais, a da frente primeiro;
   *  - tie (0 a 1): a abraçadeira prende o pano na lateral;
   *  - camera (1 a ~1,2): aproximação no fim.
   */
  setOpening(slide: number, tie: number, camera = 1) {
    this.opening.slide = slide
    this.opening.tie = this.params.tieback === 'nenhum' ? 0 : tie
    this.camera = camera
    this.locked = slide > 0 || tie > 0
    this.applyOpening()
  }

  private applyOpening() {
    const { slide, tie } = this.opening
    const { pinY, length } = this.layout
    const p = this.params
    for (const v of this.panels) {
      const { cloth, closedX, stackX, side } = v
      const n = cloth.cols
      for (let c = 0; c < n; c++) {
        // e = 0 na borda da frente (centro da tela): ela sai primeiro e puxa as outras
        const e = side < 0 ? (n - 1 - c) / (n - 1) : c / (n - 1)
        const k = smoothstep01(slide * 1.55 - e * 0.55)
        cloth.pinX[c] = closedX[c] + (stackX[c] - closedX[c]) * k
      }
      const row = Math.round((ROWS - 1) * clamp(p.tieHeight, 0.25, 0.85))
      cloth.tie.strength = smoothstep01(tie)
      cloth.tie.row = row
      cloth.tie.x = v.tieX
      cloth.tie.y = pinY + (length * row) / (ROWS - 1) - length * 0.02
      cloth.tie.half = Math.max(6, this.W * 0.02)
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
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  private onTouchMove = (e: TouchEvent) => {
    if (e.cancelable) e.preventDefault()
  }

  private onDown = (e: PointerEvent) => {
    const { x, y } = this.local(e)
    this.track(e, x, y).down = true
  }

  private onMove = (e: PointerEvent) => {
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
    const last = list.length ? list[list.length - 1] : e
    const { x, y } = this.local(last)
    this.track(e, x, y)
  }

  private onUp = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId)
    if (!p) return
    p.down = false
    if (e.pointerType !== 'mouse') this.pointers.delete(e.pointerId)
  }

  private onLeave = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId)
  }

  private track(e: PointerEvent, x: number, y: number): PointerState {
    const now = performance.now()
    let p = this.pointers.get(e.pointerId)
    if (!p) {
      p = {
        id: e.pointerId,
        type: e.pointerType,
        x,
        y,
        simX: x,
        simY: y,
        vx: 0,
        vy: 0,
        lastT: now,
        down: false,
      }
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

  private touches(k: number, n: number, now: number): ClothPointer[] {
    const out: ClothPointer[] = []
    const strength = this.params.interactionStrength * (this.reduced ? 0.5 : 1)
    if (strength <= 0) return out
    for (const p of this.pointers.values()) {
      const idle = (now - p.lastT) / 1000
      let fade = 1
      if (!p.down || p.type === 'mouse') fade = 1 - smoothstep01((idle - 0.3) / 0.4)
      if (fade <= 0) continue
      const vDecay = idle > 0.06 ? Math.max(0, 1 - (idle - 0.06) * 8) : 1
      const t0 = k / n
      const t1 = (k + 1) / n
      out.push({
        x0: p.simX + (p.x - p.simX) * t0,
        y0: p.simY + (p.y - p.simY) * t0,
        x1: p.simX + (p.x - p.simX) * t1,
        y1: p.simY + (p.y - p.simY) * t1,
        vx: p.vx * vDecay,
        vy: p.vy * vDecay,
        radius: this.params.interactionRadius * (p.type === 'touch' ? 1.15 : 1),
        strength: strength * fade * vDecay,
      })
    }
    return out
  }

  // ----------------------------------------------------------------- laço

  start() {
    if (this.running || this.destroyed || !this.ready) return
    this.running = true
    this.last = performance.now()
    this.acc = 0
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
    const r = this.container.getBoundingClientRect()
    const w = Math.round(r.width)
    const h = Math.round(r.height)
    if (w === this.W && h === this.H) return
    const bigChange = w !== this.W || Math.abs(h - this.H) > this.H * 0.15
    this.W = w
    this.H = h
    this.app.renderer.resize(w, h)
    if (bigChange && !this.locked) this.build()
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
    for (let k = 0; k < n; k++) this.stepAll(STEP, this.reduced ? 0 : this.params.breeze, this.touches(k, n, now))
    for (const ptr of this.pointers.values()) {
      ptr.simX = ptr.x
      ptr.simY = ptr.y
    }
  }

  private stepAll(dt: number, breeze: number, pointers: ClothPointer[] = []) {
    this.time += dt
    const p = this.params
    const cfg = {
      gravity: p.gravity,
      damping: p.damping,
      breeze,
      time: this.time,
    }
    const it = this.quality >= 2 ? 6 : 9
    for (const v of this.panels) v.cloth.step(dt, cfg, pointers, it)
  }

  private measure(t0: number, dt: number, now: number) {
    const work = performance.now() - t0
    this.workAvg = this.workAvg * 0.95 + work * 0.05
    if (dt > 0) this.fpsAvg = this.fpsAvg * 0.95 + (1 / dt) * 0.05
    this.frames++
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
    }
    if (this.onStats && now - this.statsT > 500) {
      this.statsT = now
      this.onStats(this.stats())
    }
  }

  stats(): FabricCurtainStats {
    return {
      fps: Math.round(this.fpsAvg),
      workMs: Math.round(this.workAvg * 10) / 10,
      points: this.panels.reduce((s, v) => s + v.cloth.n, 0),
      dpr: Math.round(this.dpr * 100) / 100,
      qualityLevel: this.quality,
    }
  }

  // ---------------------------------------------------------------- desenho

  private draw(dt = 0) {
    const { W, H } = this
    const cam = this.camera
    this.stage.scale.set(cam)
    this.stage.position.set((W / 2) * (1 - cam), (H / 2) * (1 - cam))
    const { rodY } = this.layout
    for (const v of this.panels) {
      const { cloth } = v
      const { cols, rows, x, y, z, gather } = cloth
      const pos = v.geometry.getBuffer('aPosition').data as Float32Array
      const sh = v.geometry.getBuffer('aShade').data as Float32Array
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          pos[i * 2] = x[i]
          pos[i * 2 + 1] = y[i]
          const zl = c > 0 ? z[i - 1] : z[i]
          const zr = c < cols - 1 ? z[i + 1] : z[i]
          const zu = r > 0 ? z[i - cols] : z[i]
          const zd = r < rows - 1 ? z[i + cols] : z[i]
          sh[i * 4] = gather[i]
          sh[i * 4 + 1] = clamp((zr - zl) * 0.035, -0.9, 0.9)
          sh[i * 4 + 2] = clamp((zd - zu) * 0.035, -0.9, 0.9)
        }
      v.geometry.getBuffer('aPosition').update()
      v.geometry.getBuffer('aShade').update()
      // argolas sobre o varão
      v.rings.forEach((s, k) => {
        s.x = cloth.pinX[Math.min(cols - 1, k * 3)]
        s.y = rodY
      })
      if (v.tie) this.drawTie(v, dt)
    }
  }

  private drawTie(v: PanelView, dt: number) {
    const tie = v.tie!
    const { cloth } = v
    const r = cloth.tie.row
    const { cols, x, y } = cloth
    let minX = Infinity
    let maxX = -Infinity
    let sy = 0
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (x[i] < minX) minX = x[i]
      if (x[i] > maxX) maxX = x[i]
      sy += y[i]
    }
    const ty = sy / cols
    const a = smoothstep01((cloth.tie.strength - 0.25) / 0.5)
    const cx = (minX + maxX) / 2
    // balanço: a borla acompanha o movimento do pano com atraso
    const vel = dt > 0 ? (cx - tie.lastX) / dt : 0
    tie.lastX = cx
    tie.swing += (clamp(-vel * 0.0016, -0.35, 0.35) - tie.swing) * Math.min(1, dt * 4)
    if (tie.bow) {
      const w = clamp((maxX - minX) * 2.1, 64, 150)
      tie.bow.scale.set(w / this.tex!.bow.width)
      tie.bow.position.set(cx, ty)
      tie.bow.rotation = tie.swing * 0.25
      tie.bow.alpha = a
    }
    if (tie.rope && tie.ropePts && tie.ropeBox && tie.tassel) {
      const cordH = clamp(this.layout.pipe * 0.75, 7, 13)
      const k = cordH / this.tex!.cord.height
      const pts = tie.ropePts
      const x0 = minX - 3
      const x1 = maxX + 3
      for (let i = 0; i < pts.length; i++) {
        const t = i / (pts.length - 1)
        pts[i].set((x0 + (x1 - x0) * t) / k, (ty + Math.sin(t * Math.PI) * 2.5) / k)
      }
      tie.ropeBox.scale.set(k)
      tie.ropeBox.alpha = a
      // a borla pende do lado de dentro (virado para o centro da tela)
      tie.tassel.position.set(v.side < 0 ? x1 - 2 : x0 + 2, ty - cordH * 0.2)
      tie.tassel.rotation = tie.swing
      tie.tassel.alpha = a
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
    for (const v of this.panels) {
      v.geometry.destroy()
      v.shader.destroy()
    }
    this.panels = []
    this.tex?.ring.destroy(true)
    this.app?.destroy({ removeView: false }, { children: true })
    this.app = null
  }
}

/** Malha de uma metade: cols x rows pontos; uv = posição no pano (0 a 1). */
function makeGeometry(cols: number, rows: number) {
  const n = cols * rows
  const positions = new Float32Array(n * 2)
  const uvs = new Float32Array(n * 2)
  const shade = new Float32Array(n * 4)
  const indices = new Uint32Array((cols - 1) * (rows - 1) * 6)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      uvs[i * 2] = c / (cols - 1)
      uvs[i * 2 + 1] = r / (rows - 1)
      shade[i * 4] = 1
    }
  let o = 0
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c
      indices[o++] = a
      indices[o++] = a + 1
      indices[o++] = a + cols
      indices[o++] = a + 1
      indices[o++] = a + cols + 1
      indices[o++] = a + cols
    }
  return new Geometry({
    attributes: {
      aPosition: { buffer: positions, format: 'float32x2' },
      aUV: { buffer: uvs, format: 'float32x2' },
      aShade: { buffer: shade, format: 'float32x4' },
    },
    indexBuffer: indices,
  })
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
