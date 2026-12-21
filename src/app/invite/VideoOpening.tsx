import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion'
import { useRibbonTint } from './ribbonTint'
import type { TemplateArt } from '../../content/templates'

type Props = {
  opening: TemplateArt['opening']
  /** a capa do convite é o próprio fim da abertura: a troca não aparece. Senão, dissolve para a capa */
  seamless: boolean
  /** texto do cartãozinho do convite fechado (nomes ou iniciais); vazio = nada */
  label: string
  /** cor do laço (HEX); vazio = a do vídeo */
  ribbon?: string
  tapLabel: string
  skipLabel: string
  /** a capa já pode aparecer por baixo (a abertura está mostrando exatamente a mesma imagem) */
  onReveal: () => void
  /** a abertura sumiu e pode ser desmontada */
  onDone: () => void
}

/** escala e ponto fixo que fazem a região `zoom` ocupar o quadro inteiro */
function zoomOf(o: TemplateArt['opening']) {
  const { width: FW, height: FH } = o.frame
  const z = o.zoom
  const scale = FW / z.width
  return { scale, origin: `${((scale * z.x) / (scale - 1) / FW) * 100}% ${((scale * z.y) / (scale - 1) / FH) * 100}%` }
}

/** dimensiona o "palco" (proporção do vídeo) para cobrir o contêiner, como object-fit: cover */
function fitStage(container: HTMLElement, s: HTMLElement, o: TemplateArt['opening']) {
  const { width: FW, height: FH } = o.frame
  const w = container.clientWidth
  const h = container.clientHeight
  const sw = Math.max(w, (h * FW) / FH)
  const sh = (sw * FH) / FW
  s.style.width = `${sw}px`
  s.style.height = `${sh}px`
  s.style.left = `${(w - sw) / 2}px`
  s.style.top = `${(h - sh) / 2}px`
  return { sw, sh }
}

/**
 * Capa dos modelos com arte própria: o último quadro da abertura, já com o
 * zoom final. É montada do mesmo jeito que a abertura, então a troca é
 * invisível (mesma imagem, mesmo tamanho, mesmo desenho na tela).
 */
export function ArtCover({ art, className }: { art: TemplateArt; className?: string }) {
  const o = art.opening
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const zoom = zoomOf(o)
  useLayoutEffect(() => {
    const el = root.current!
    const fit = () => stage.current && fitStage(el, stage.current, o)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [o])
  return (
    <div ref={root} className={`artcover ${className ?? ''}`} aria-hidden="true">
      <div ref={stage} className="vopen__stage" style={{ transform: `scale(${zoom.scale})`, transformOrigin: zoom.origin }}>
        <img className="artcover__img" src={o.last} alt="" />
      </div>
    </div>
  )
}

type Box = { l: number; r: number; t: number; b: number; o: number }

/** posição do cartãozinho no instante `time` do vídeo, interpolando as medidas */
function labelAt(track: TemplateArt['opening']['label'], fps: number, time: number): Box {
  const f = time * fps
  let i = 0
  while (i < track.length - 1 && track[i + 1][0] <= f) i++
  const a = track[i]
  const b = track[Math.min(i + 1, track.length - 1)]
  const k = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])))
  const mix = (j: number) => a[j] + (b[j] - a[j]) * k
  return { l: mix(1), r: mix(2), t: mix(3), b: mix(4), o: mix(5) }
}

/**
 * Abertura em vídeo (Laço de Cetim), usada em qualquer modelo de convite.
 *
 * 1. Mostra o primeiro quadro com os nomes no cartãozinho e "toque para abrir".
 * 2. No toque, toca o vídeo (o laço cai e as abas abrem). Os nomes acompanham
 *    o cartãozinho quadro a quadro, até ele virar com a aba.
 * 3. No fim, troca o vídeo pela mesma imagem em alta resolução (alinhada pixel
 *    a pixel) e aproxima até a região que é a própria capa do convite. Como a
 *    capa é recortada dessa mesma imagem, a passagem para o convite não aparece.
 *    Nos modelos com outra capa (`seamless` falso), dissolve para ela durante a
 *    aproximação.
 *
 * O vídeo é 9:16 e cobre a tela (como object-fit: cover); o "palco" tem o
 * tamanho do vídeo, e tudo dentro dele usa as medidas do quadro.
 */
export function VideoOpening({ opening: o, seamless, label, ribbon = '', tapLabel, skipLabel, onReveal, onDone }: Props) {
  const { width: FW, height: FH, fps } = o.frame
  const base = o.label[0]
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labelEl = useRef<HTMLSpanElement>(null)
  const [started, setStarted] = useState(false)
  const step = useRef<'idle' | 'playing' | 'zoom' | 'done'>('idle')
  const tl = useRef<gsap.core.Timeline | null>(null)

  const zoom = zoomOf(o)
  const tint = useRibbonTint(canvas, video, o, ribbon)

  // palco 9:16 cobrindo a tela, e nomes do tamanho do cartãozinho
  useLayoutEffect(() => {
    const el = root.current!
    const fit = () => {
      const s = stage.current
      if (!s) return
      const { sw, sh } = fitStage(el, s, o)
      const text = labelEl.current?.firstElementChild as HTMLElement | null
      if (text) {
        const bw = ((base[2] - base[1]) / FW) * sw
        const bh = ((base[4] - base[3]) / FH) * sh
        let size = bh * 0.42
        text.style.fontSize = `${size}px`
        const room = bw * 0.84
        if (text.offsetWidth > room) size *= room / text.offsetWidth
        text.style.fontSize = `${size}px`
      }
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [FW, FH, base, o])

  // nomes presos ao cartãozinho, sincronizados com os quadros do vídeo
  useEffect(() => {
    const v = video.current!
    const place = (time: number) => {
      const box = labelEl.current
      if (!box) return
      const p = labelAt(o.label, fps, time)
      box.style.left = `${(p.l / FW) * 100}%`
      box.style.top = `${(p.t / FH) * 100}%`
      box.style.width = `${((p.r - p.l) / FW) * 100}%`
      box.style.height = `${((p.b - p.t) / FH) * 100}%`
      box.style.opacity = String(p.o)
      box.style.setProperty('--sx', String((p.r - p.l) / (base[2] - base[1])))
      box.style.setProperty('--sy', String((p.b - p.t) / (base[4] - base[3])))
    }
    let raf = 0
    let alive = true
    const rvfc = 'requestVideoFrameCallback' in v
    const tick = (_now?: number, meta?: { mediaTime: number }) => {
      if (!alive) return
      place(meta?.mediaTime ?? v.currentTime)
      if (rvfc) v.requestVideoFrameCallback(tick)
      else raf = requestAnimationFrame(() => tick())
    }
    tick()
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      tl.current?.kill()
    }
  }, [o.label, fps, FW, FH, base])

  /** troca para o quadro em alta e aproxima até a capa */
  const finish = (fast = false) => {
    if (step.current === 'zoom' || step.current === 'done') return
    step.current = 'zoom'
    const el = root.current!
    const q = gsap.utils.selector(el)
    tl.current?.kill()
    gsap.to(q('.vopen__skip'), { opacity: 0, duration: 0.3, pointerEvents: 'none' })
    const end = () => {
      onReveal()
      gsap.to(el, {
        opacity: 0,
        duration: seamless ? 0.5 : 0.9,
        delay: seamless ? 0.8 : 0,
        ease: 'none',
        onComplete: () => {
          step.current = 'done'
          onDone()
        },
      })
    }
    if (fast && !seamless) {
      end()
      return
    }
    if (fast || prefersReducedMotion()) {
      // pulando: mostra direto o fim (a capa), sem o filme
      gsap.set(q('.vopen__hd'), { opacity: 1 })
      gsap.set(q('.vopen__label'), { opacity: 0 })
      gsap.set(stage.current, { scale: zoom.scale })
      end()
      return
    }
    tl.current = gsap
      .timeline(seamless ? { onComplete: end } : {})
      .to(q('.vopen__hd'), { opacity: 1, duration: 0.5, ease: 'power1.inOut' }, 0)
      .to(stage.current, { scale: zoom.scale, duration: 2, ease: 'power2.inOut' }, 0)
    if (!seamless) tl.current.call(end, undefined, 1)
  }

  const start = () => {
    if (step.current !== 'idle') return
    step.current = 'playing'
    setStarted(true)
    gsap.to(root.current!.querySelector('.vopen__hint'), { opacity: 0, duration: 0.25 })
    if (prefersReducedMotion()) {
      finish(true)
      return
    }
    video.current!.play().catch(() => finish(true))
  }

  const skip = () => {
    const v = video.current
    if (v && !v.paused) v.pause()
    finish(true)
  }

  return (
    <div ref={root} className={`vopen ${started ? 'is-started' : ''} ${tint === 'pending' ? 'is-tinting' : ''}`} data-tint={tint} style={{ '--vopen-poster': `url(${o.poster})`, '--vopen-ink': o.ink } as CSSProperties}>
      <div ref={stage} className="vopen__stage" style={{ transformOrigin: zoom.origin }}>
        <video
          ref={video}
          className="vopen__video"
          src={o.video}
          poster={o.poster}
          muted
          playsInline
          preload="auto"
          onEnded={() => finish()}
          onError={() => step.current === 'playing' && finish(true)}
          aria-hidden="true"
        />
        {(tint === 'pending' || tint === 'ready') && <canvas ref={canvas} className="vopen__tint" width={FW} height={FH} aria-hidden="true" />}
        <img className="vopen__hd" src={o.last} alt="" aria-hidden="true" />
        {label && (
          <span ref={labelEl} className="vopen__label" aria-hidden="true">
            <span>{label}</span>
          </span>
        )}
      </div>
      {!started && (
        <button type="button" className="vopen__tap" onClick={start} aria-label={tapLabel}>
          <span className="vopen__hint">{tapLabel}</span>
        </button>
      )}
      <button type="button" className="vopen__skip" onClick={skip}>
        {skipLabel}
      </button>
    </div>
  )
}
