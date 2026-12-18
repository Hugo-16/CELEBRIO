import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import scene from './scene.json'
import ceuImg from './assets/ceu.webp'
import ceuBlur from './assets/ceu-blur.webp'
import ursinhoImg from './assets/ursinho.webp'
import nuvemImg from './assets/nuvem.webp'
import starsSheet from './assets/stars.webp'
import { Particles } from './particles'

// Coordenadas da ilustração original (1125 × 2000 px)
const [IW, IH] = scene.image
const BEAR = scene.bear
const CLOUD = scene.cloud
const GROUP = scene.group // caixa que contém nuvem + ursinho + lanterna
const HIT = scene.hit // silhueta do conjunto (1/4 da resolução) para o teste de toque
const MOON = { x: scene.moon[0], y: scene.moon[1] }
const LANTERN = { x: scene.lantern[0] - GROUP.x, y: scene.lantern[1] - GROUP.y } // relativo ao grupo
const GROUP_C = { x: GROUP.x + GROUP.w / 2, y: 1420 } // centro visual do conjunto
const SHEET = scene.sheet
// altura (na ilustração) do centro da instrução: faixa livre entre as estrelas grandes, acima da lua e do ursinho
const HINT_Y = 768

// Deslocamento mínimo (px de tela) para um arraste ser considerado válido — evita abrir com um simples toque
const VALID_DRAG = 40

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function computeStage() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  let h = vh
  let w = (h * IW) / IH
  // Em telas muito estreitas, evita cortar demais as laterais
  if (w > vw / 0.76) {
    w = vw / 0.76
    h = (w * IH) / IW
  }
  return { vw, vh, w, h, left: (vw - w) / 2, top: (vh - h) * 0.55, s: w / IW }
}

function useStage() {
  const [st, set] = useState(computeStage)
  useEffect(() => {
    const f = () => set(computeStage())
    window.addEventListener('resize', f)
    window.visualViewport?.addEventListener('resize', f)
    return () => {
      window.removeEventListener('resize', f)
      window.visualViewport?.removeEventListener('resize', f)
    }
  }, [])
  return st
}

/* ───────── Estrela grande (recorte original da ilustração) ───────── */
function BigStar({ star, s, index, onBurst, isGroupAt, glint }) {
  const spriteRef = useRef(null)
  const haloRef = useRef(null)
  const hit = Math.max(46, star.size * s * 1.1)

  const shine = (e) => {
    if (isGroupAt(e.clientX, e.clientY)) return // toque sobre o conjunto: deixa o palco iniciar o arraste
    e.stopPropagation()
    const ease = 'cubic-bezier(.22,.8,.3,1)'
    spriteRef.current?.animate(
      [
        { opacity: 1, transform: 'scale(1) rotate(0deg)', filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,214,130,0))' },
        { opacity: 1, transform: 'scale(1.85) rotate(10deg)', filter: 'brightness(1.4) drop-shadow(0 0 10px rgba(255,214,130,1))', offset: 0.22 },
        { opacity: 0.7, transform: 'scale(1.6) rotate(6deg)', filter: 'brightness(1.15) drop-shadow(0 0 6px rgba(255,214,130,.8))', offset: 0.34 },
        { opacity: 1, transform: 'scale(1.75) rotate(8deg)', filter: 'brightness(1.45) drop-shadow(0 0 12px rgba(255,214,130,1))', offset: 0.46 },
        { opacity: 0.8, transform: 'scale(1.55) rotate(4deg)', filter: 'brightness(1.2) drop-shadow(0 0 8px rgba(255,214,130,.8))', offset: 0.58 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,214,130,0))', offset: 0.97 },
        { opacity: 0, transform: 'scale(1) rotate(0deg)', filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,214,130,0))' },
      ],
      { duration: 1900, easing: ease },
    )
    haloRef.current?.animate(
      [
        { opacity: 0, transform: 'scale(.4)' },
        { opacity: 1, transform: 'scale(1.5)', offset: 0.25 },
        { opacity: 0.55, transform: 'scale(1.2)', offset: 0.45 },
        { opacity: 0.85, transform: 'scale(1.35)', offset: 0.55 },
        { opacity: 0, transform: 'scale(1)' },
      ],
      { duration: 1900, easing: ease },
    )
    onBurst(star.x * s, star.y * s, Math.max(10, star.r * s * 0.9))
  }

  const sz = star.size * s
  return (
    <button
      type="button"
      className="star-hit"
      aria-label="Estrela"
      style={{ left: star.x * s - hit / 2, top: star.y * s - hit / 2, width: hit, height: hit, '--i': index }}
      data-sx={star.x}
      data-sy={star.y}
      onPointerDown={shine}
      tabIndex={-1}
    >
      <span className="star-lit" style={{ width: Math.max(14, sz * 0.9), height: Math.max(14, sz * 0.9) }} />
      <span ref={haloRef} className={`star-halo ${glint ? 'is-glint' : ''}`} style={{ width: sz * 1.3, height: sz * 1.3 }} />
      <span
        ref={spriteRef}
        className={`star-sprite ${glint ? 'is-glint' : ''}`}
        style={{
          width: sz,
          height: sz,
          backgroundImage: `url(${starsSheet})`,
          backgroundSize: `${(SHEET[0] / star.size) * 100}% ${(SHEET[1] / star.size) * 100}%`,
          backgroundPosition: `${(star.sx / (SHEET[0] - star.size)) * 100}% 0%`,
        }}
      />
    </button>
  )
}

/* ───────── Pontinho de estrela ───────── */
function DotStar({ dot, s, index, onBurst, isGroupAt }) {
  const ref = useRef(null)
  const hit = 40
  const shine = (e) => {
    if (isGroupAt(e.clientX, e.clientY)) return // toque sobre o conjunto: deixa o palco iniciar o arraste
    e.stopPropagation()
    ref.current?.animate(
      [
        { opacity: 0, transform: 'scale(.6)' },
        { opacity: 1, transform: 'scale(2.6)', offset: 0.2 },
        { opacity: 0.5, transform: 'scale(1.8)', offset: 0.35 },
        { opacity: 1, transform: 'scale(2.3)', offset: 0.5 },
        { opacity: 0, transform: 'scale(1)' },
      ],
      { duration: 1500, easing: 'ease-out' },
    )
    onBurst(dot[0] * s, dot[1] * s, 4, 0.6)
  }
  const d = Math.max(10, dot[2] * 4 * s)
  return (
    <button
      type="button"
      className="star-hit dot"
      aria-label="Estrelinha"
      tabIndex={-1}
      style={{ left: dot[0] * s - hit / 2, top: dot[1] * s - hit / 2, width: hit, height: hit, '--i': index }}
      data-sx={dot[0]}
      data-sy={dot[1]}
      onPointerDown={shine}
    >
      <span className="star-lit is-small" />
      <span ref={ref} className="dot-glow" style={{ width: d, height: d }} />
    </button>
  )
}

/* ───────── Estrelinhas que surgem e somem pelo céu ───────── */
function randomSkyPoint() {
  for (let i = 0; i < 20; i++) {
    const x = 40 + Math.random() * (IW - 80)
    const y = 40 + Math.random() * 1500
    const nearBear = x > 160 && x < 990 && y > 960
    const nearMoon = Math.hypot(x - MOON.x, y - MOON.y) < 170
    if (!nearBear && !nearMoon) return { x, y }
  }
  return { x: 900, y: 500 }
}

function Twinkle({ s, seed }) {
  const [p, setP] = useState(randomSkyPoint)
  const dur = useMemo(() => 3.6 + (seed % 5) * 0.7, [seed])
  const size = useMemo(() => 6 + Math.random() * 5, [p])
  return (
    <span
      className="twinkle"
      style={{
        left: p.x * s - size / 2,
        top: p.y * s - size / 2,
        width: size,
        height: size,
        animationDuration: `${dur}s`,
        animationDelay: `${(seed * 0.83) % dur}s`,
      }}
      onAnimationIteration={() => setP(randomSkyPoint())}
    />
  )
}

/* ───────── Ícone de mão (demonstração do arraste) ───────── */
const HandIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z" />
  </svg>
)

/* ═════════════════════════ CAPA ═════════════════════════ */
export default function Cover({ phase, onOpen }) {
  const st = useStage()
  const { s } = st
  const [ready, setReady] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [touched, setTouched] = useState(false)
  const [glints, setGlints] = useState(() => new Set())
  const stageRef = useRef(null)
  const groupRef = useRef(null)
  const canvasRef = useRef(null)
  const partsRef = useRef(null)
  const stRef = useRef(st)
  stRef.current = st
  const m = useRef({ dragging: false, pid: null, x: 0, y: 0, ox: 0, oy: 0, sx: 0, sy: 0, maxDist: 0, rot: 0, opened: false, openedAt: 0, emitAcc: 0, lamp: 0 })
  const starEls = useRef([])

  // Estrelas que podem ser iluminadas pela lanterna (posição na ilustração + último brilho aplicado)
  useEffect(() => {
    starEls.current = [...stageRef.current.querySelectorAll('[data-sx]')].map((el) => ({
      el,
      x: +el.dataset.sx,
      y: +el.dataset.sy,
      lit: 0,
    }))
  }, [])

  // Carregamento: só mostra a cena quando as camadas estiverem decodificadas
  useEffect(() => {
    let alive = true
    const load = (src) => {
      const i = new Image()
      i.src = src
      return i.decode ? i.decode().catch(() => {}) : new Promise((r) => (i.onload = r))
    }
    Promise.all([load(ceuImg), load(nuvemImg), load(ursinhoImg), load(starsSheet)]).then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])

  // Canvas de partículas
  useEffect(() => {
    if (!partsRef.current) partsRef.current = new Particles(canvasRef.current)
    partsRef.current.resize(st.w, st.h)
  }, [st.w, st.h])

  const burst = useCallback((x, y, r, scale = 1) => {
    partsRef.current?.emit(x, y, { count: Math.round(14 * scale), radius: r, speed: 1.3, size: 5, sizeVar: 6, spark: 0.45, life: 800 })
    partsRef.current?.emit(x, y, { count: Math.round(8 * scale), radius: r * 0.4, speed: 0.4, size: 10, sizeVar: 8, spark: 0, life: 1100 })
  }, [])

  // Teste de toque preciso: só a silhueta do ursinho/nuvem/lanterna (não o retângulo)
  const hitImg = useCallback((ix, iy) => {
    const M = m.current
    const gx = Math.floor((ix - GROUP.x - M.x) / HIT.scale)
    const gy = Math.floor((iy - GROUP.y - M.y) / HIT.scale)
    const row = HIT.rows[gy]
    if (!row) return false
    for (let i = 0; i < row.length; i += 2) if (gx >= row[i] && gx < row[i + 1]) return true
    return false
  }, [])
  const toImg = (cx, cy) => {
    const r = stageRef.current.getBoundingClientRect()
    const sc = stRef.current.s
    return { x: (cx - r.left) / sc, y: (cy - r.top) / sc }
  }
  const isGroupAt = useCallback(
    (cx, cy) => {
      if (m.current.opened || !stageRef.current) return false
      const p = toImg(cx, cy)
      return hitImg(p.x, p.y)
    },
    [hitImg],
  )

  // Mantém o centro do conjunto dentro da área visível da tela
  const clampToView = (M) => {
    const S = stRef.current
    const minX = Math.max(0, -S.left) / S.s
    const maxX = Math.min(S.w, S.vw - S.left) / S.s
    const minY = Math.max(0, -S.top) / S.s
    const maxY = Math.min(S.h, S.vh - S.top) / S.s
    const cx = GROUP_C.x + M.x
    const cy = GROUP_C.y + M.y
    M.x += clamp(cx, minX + 40, maxX - 40) - cx
    M.y += clamp(cy, minY + 40, maxY - 40) - cy
  }

  // Sequência de abertura (só depois de soltar)
  const startOpening = useCallback(() => {
    const M = m.current
    if (M.opened) return // garante uma única abertura
    M.opened = true
    M.openedAt = performance.now()
    M.baseY = M.y
    setDragging(false)
    // algumas estrelas cintilam discretamente
    const idx = scene.bigStars.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 8)
    setGlints(new Set(idx))
    // poeira luminosa ao redor do ursinho, aos poucos
    const sc = stRef.current.s
    const P = partsRef.current
    for (let k = 0; k < 7; k++) {
      setTimeout(() => {
        const lx = (GROUP.x + LANTERN.x + M.x) * sc
        const ly = (GROUP.y + LANTERN.y + M.y) * sc
        P?.emit(lx, ly, { count: 3, radius: 70 * sc, speed: 0.25, speedVar: 0.8, size: 2.5, sizeVar: 3, spark: 0.15, life: 1500, lifeVar: 900, gravity: -0.003 })
        P?.emit((GROUP_C.x + M.x) * sc, (GROUP_C.y + M.y) * sc, { count: 1, radius: 170 * sc, speed: 0.2, size: 2.5, sizeVar: 2.5, spark: 0.2, life: 1600, lifeVar: 800, gravity: -0.003 })
      }, k * 150)
    }
    // chuva discreta de estrelinhas a partir da nuvem
    for (let k = 0; k < 6; k++) {
      setTimeout(() => {
        const cx = (GROUP_C.x + M.x) * sc
        const cy = (CLOUD.y + CLOUD.h * 0.35 + M.y) * sc
        P?.emit(cx, cy - 160 * sc, { count: 3, radius: 260 * sc, speed: 0.35, angle: Math.PI / 2, spread: 1.2, size: 2.5, sizeVar: 3, spark: 0.5, life: 1300, lifeVar: 500, gravity: 0.012 })
      }, 200 + k * 110)
    }
    const sr = stageRef.current.getBoundingClientRect()
    onOpen({ x: sr.left + (GROUP.x + LANTERN.x + M.x) * sc, y: sr.top + (GROUP.y + LANTERN.y + M.y) * sc })
  }, [onOpen])

  // Loop de animação: retorno suave, inclinação, partículas
  useEffect(() => {
    let raf
    let prev = performance.now()
    const tick = (now) => {
      const dt = Math.min(48, now - prev)
      prev = now
      const M = m.current
      const sc = stRef.current.s
      if (!M.dragging && !M.opened) {
        // solto sem arraste válido: o conjunto flutua de volta ao lugar original
        const k = 1 - Math.pow(0.86, dt / 16.67)
        M.x += (0 - M.x) * k
        M.y += (0 - M.y) * k
        if (Math.abs(M.x) < 0.05) M.x = 0
        if (Math.abs(M.y) < 0.05) M.y = 0
      }
      let lift = 0
      let scl = M.dragging ? 1.025 : 1
      if (M.opened) {
        const t = Math.min(1, (now - M.openedAt) / 1500)
        const e = t * t * (3 - 2 * t)
        lift = -14 * e
        scl = 1 + 0.015 * e
      }
      const vx = ((M.x - (M.px ?? M.x)) * sc) / Math.max(1, dt / 16.67)
      M.px = M.x
      M.rot += (clamp(vx * 0.5, -4, 4) - M.rot) * 0.12
      if (M.opened) M.rot *= 0.9
      const el = groupRef.current
      if (el) el.style.transform = `translate3d(${M.x * sc}px, ${(M.y + lift) * sc}px, 0) rotate(${M.rot}deg) scale(${scl})`
      stageRef.current?.style.setProperty('--prog', clamp(M.maxDist / VALID_DRAG, 0, 1).toFixed(3))
      // luz da lanterna: acende suave ao arrastar, cresce discretamente ao soltar, apaga aos poucos
      const target = M.opened ? 1.35 : M.dragging ? 1 : 0
      M.lamp += (target - M.lamp) * (1 - Math.pow(M.opened ? 0.93 : 0.9, dt / 16.67))
      if (M.lamp < 0.003) M.lamp = 0
      if (el) el.style.setProperty('--lamp', M.lamp.toFixed(3))
      // estrelas próximas da lanterna ficam levemente mais brilhantes
      const lx0 = GROUP.x + LANTERN.x + M.x
      const ly0 = GROUP.y + LANTERN.y + M.y + lift
      const LR = 300
      const amp = Math.min(1, M.lamp)
      for (const sEl of starEls.current) {
        let f = 0
        if (amp > 0) {
          const dx = sEl.x - lx0
          const dy = sEl.y - ly0
          const d2 = dx * dx + dy * dy
          if (d2 < LR * LR) {
            const q = 1 - Math.sqrt(d2) / LR
            f = q * q * amp
          }
        }
        if (Math.abs(f - sEl.lit) > 0.012 || (f === 0 && sEl.lit !== 0)) {
          sEl.lit = f
          sEl.el.style.setProperty('--lit', f.toFixed(3))
        }
      }
      // poucas partículas discretas acompanhando a lanterna durante o arraste
      if (M.dragging) {
        const speed = Math.abs(vx)
        M.emitAcc += dt * (0.006 + Math.min(speed, 10) * 0.004)
        const lx = (GROUP.x + LANTERN.x + M.x) * sc
        const ly = (GROUP.y + LANTERN.y + M.y) * sc
        while (M.emitAcc > 1) {
          M.emitAcc -= 1
          partsRef.current?.emit(lx + (Math.random() - 0.5) * 50 * sc, ly + (Math.random() - 0.3) * 70 * sc, {
            count: 1, speed: 0.3, size: 2.5, sizeVar: 3.5, spark: 0.2, life: 1000, lifeVar: 700, gravity: -0.002,
          })
        }
      }
      partsRef.current?.step(dt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  /* ── Pointer Events: o arraste é tratado no palco, com teste de silhueta ── */
  const onDown = (e) => {
    const M = m.current
    if (M.opened || phase !== 'cover' || M.dragging) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const p = toImg(e.clientX, e.clientY)
    if (!hitImg(p.x, p.y)) return
    e.preventDefault()
    try {
      stageRef.current.setPointerCapture(e.pointerId)
    } catch {
      /* sem captura: os eventos continuam chegando ao palco */
    }
    M.pid = e.pointerId
    M.ox = p.x - M.x
    M.oy = p.y - M.y
    M.sx = e.clientX
    M.sy = e.clientY
    M.maxDist = 0
    M.dragging = true
    setDragging(true)
    setTouched(true)
  }
  const onMove = (e) => {
    const M = m.current
    if (!M.dragging || e.pointerId !== M.pid) return
    const p = toImg(e.clientX, e.clientY)
    // acompanha o dedo diretamente, sem atraso
    M.x = p.x - M.ox
    M.y = p.y - M.oy
    clampToView(M)
    M.maxDist = Math.max(M.maxDist, Math.hypot(e.clientX - M.sx, e.clientY - M.sy))
  }
  const endDrag = (e, released) => {
    const M = m.current
    if (!M.dragging || (e && e.pointerId !== M.pid)) return
    M.dragging = false
    M.pid = null
    setDragging(false)
    try {
      if (e) stageRef.current.releasePointerCapture(e.pointerId)
    } catch {
      /* já liberado */
    }
    // abre SOMENTE ao soltar, e apenas se houve um arraste real (não um simples toque)
    if (released && M.maxDist >= VALID_DRAG) startOpening()
  }
  const onUp = (e) => endDrag(e, true)
  const onCancel = (e) => endDrag(e, false)

  const onKey = (e) => {
    const M = m.current
    if (M.opened) return
    const step = 45
    const map = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] }
    const d = map[e.key]
    if (d) {
      e.preventDefault()
      setTouched(true)
      M.kb = true
      M.x += d[0]
      M.y += d[1]
      clampToView(M)
      M.maxDist = Math.max(M.maxDist, Math.hypot(M.x, M.y) * stRef.current.s)
      M.dragging = true
      clearTimeout(M.kbT)
      M.kbT = setTimeout(() => {
        if (M.kb && !M.opened) M.dragging = false
      }, 4000)
    } else if ((e.key === 'Enter' || e.key === ' ') && M.kb) {
      // "soltar" pelo teclado
      e.preventDefault()
      M.kb = false
      clearTimeout(M.kbT)
      M.dragging = false
      if (M.maxDist >= VALID_DRAG) startOpening()
      else M.maxDist = 0
    }
  }

  const moonTap = (e) => {
    if (isGroupAt(e.clientX, e.clientY)) return
    e.stopPropagation()
    burst(MOON.x * s, MOON.y * s, 60 * s, 1.4)
  }

  const opening = phase === 'opening'
  const gcx = GROUP_C.x * s
  const gcy = (BEAR.y + BEAR.h * 0.5) * s

  return (
    <div className={`cover ${ready ? 'is-ready' : ''} ${opening ? 'is-opening' : ''}`} aria-label="Capa do convite">
      <div className="cover-backdrop" style={{ backgroundImage: `url(${ceuBlur})` }} />
      <div
        ref={stageRef}
        className={`stage ${dragging ? 'is-dragging' : ''}`}
        style={{ width: st.w, height: st.h, left: st.left, top: st.top }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onLostPointerCapture={onCancel}
      >
        <img className="layer bg" src={ceuImg} alt="" draggable="false" fetchpriority="high" />

        <span className="moon-halo" style={{ left: MOON.x * s, top: MOON.y * s, width: 460 * s, height: 460 * s }} />
        <button
          type="button"
          className="moon-hit"
          aria-label="Lua"
          tabIndex={-1}
          style={{ left: (MOON.x - 110) * s, top: (MOON.y - 110) * s, width: 220 * s, height: 220 * s }}
          onPointerDown={moonTap}
        />

        <div className="layer stars">
          {scene.dots.map((d, i) => (
            <DotStar key={'d' + i} dot={d} s={s} index={i} onBurst={burst} isGroupAt={isGroupAt} />
          ))}
          {scene.bigStars.map((b, i) => (
            <BigStar key={'b' + i} star={b} s={s} index={i} onBurst={burst} isGroupAt={isGroupAt} glint={glints.has(i)} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <Twinkle key={'t' + i} s={s} seed={i + 1} />
          ))}
        </div>

        {/* Conjunto arrastável: nuvem + lanterna + ursinho num único grupo */}
        <div
          ref={groupRef}
          className="group"
          role="button"
          tabIndex={0}
          aria-label="Ursinho na nuvem com lanterna. Arraste e solte para abrir o convite (ou mova com as setas e pressione Enter)."
          style={{
            left: GROUP.x * s,
            top: GROUP.y * s,
            width: GROUP.w * s,
            height: GROUP.h * s,
            transformOrigin: `${(GROUP_C.x - GROUP.x) * s}px ${(GROUP_C.y - GROUP.y) * s}px`,
          }}
          onKeyDown={onKey}
        >
          {/* nuvem: um único elemento, sempre inteiro; na abertura some junto com o conjunto (fade) */}
          <img
            className="group-cloud"
            src={nuvemImg}
            alt=""
            draggable="false"
            style={{ left: (CLOUD.x - GROUP.x) * s, top: (CLOUD.y - GROUP.y) * s, width: CLOUD.w * s, height: CLOUD.h * s }}
          />
          <span className="lantern-light" style={{ left: LANTERN.x * s, top: LANTERN.y * s, width: 760 * s, height: 760 * s }} />
          <span className="lantern-glow" style={{ left: LANTERN.x * s, top: LANTERN.y * s, width: 300 * s, height: 300 * s }} />
          <img
            className="group-bear"
            src={ursinhoImg}
            alt=""
            draggable="false"
            style={{ left: (BEAR.x - GROUP.x) * s, top: (BEAR.y - GROUP.y) * s, width: BEAR.w * s, height: BEAR.h * s }}
          />
        </div>

        {/* Demonstração do gesto: mão que "pega" e arrasta */}
        <div
          className={`hand ${dragging || opening ? 'is-hidden' : ''}`}
          style={{ left: gcx, top: gcy, '--dx': `${-70 * s}px`, '--dy': `${-150 * s}px` }}
          aria-hidden="true"
        >
          <span className="hand-ring" />
          <HandIcon />
        </div>

        <canvas ref={canvasRef} className="layer particles" aria-hidden="true" />
      </div>

      {/* topo: frase poética (script); perto do ursinho: a instrução (chamada para ação) */}
      <header className={`cover-head ${dragging ? 'is-dim' : ''} ${opening ? 'is-hidden' : ''}`}>
        <h1 className="cover-title">Um segredinho no céu...</h1>
      </header>
      <p
        className={`hint ${dragging ? 'is-dim' : ''} ${opening ? 'is-hidden' : ''}`}
        style={{ top: st.top + HINT_Y * s }}
      >
        <span className="hint-text">
          <span className="hint-spark is-left" aria-hidden="true">✦</span>
          <span className="hint-line">Arraste e solte o ursinho</span>{' '}
          <span className="hint-line">para descobrir!</span>
          <span className="hint-spark is-right" aria-hidden="true">✦</span>
        </span>
      </p>
    </div>
  )
}
