import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion'
import type { TemplateArt } from '../../content/templates'

type Props = {
  art: TemplateArt
  /** texto do cartãozinho do convite fechado (nomes ou iniciais); vazio = nada */
  label: string
  tapLabel: string
  skipLabel: string
  /** a capa já pode aparecer por baixo (a abertura está cobrindo a tela com a mesma imagem) */
  onReveal: () => void
  /** a abertura sumiu e pode ser desmontada */
  onDone: () => void
}

/**
 * Abertura em vídeo dos modelos com arte própria (ex.: Laço de Cetim).
 *
 * 1. Mostra o primeiro quadro com os nomes no cartãozinho e "toque para abrir".
 * 2. No toque, toca o vídeo (o laço cai e as abas abrem).
 * 3. No fim, aproxima o último quadro e funde com a imagem da capa, que fica
 *    exatamente onde a capa do convite vai estar. Aí a abertura some.
 *
 * O vídeo é 9:16 e cobre a tela inteira (como object-fit: cover); o "palco"
 * tem o tamanho do vídeo, para o cartãozinho e o zoom usarem % do quadro.
 */
export function VideoOpening({ art, label, tapLabel, skipLabel, onReveal, onDone }: Props) {
  const o = art.opening
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const step = useRef<'idle' | 'playing' | 'zoom' | 'done'>('idle')
  const tl = useRef<gsap.core.Timeline | null>(null)

  // palco 9:16 cobrindo a tela
  useLayoutEffect(() => {
    const el = root.current!
    const fit = () => {
      const s = stage.current
      if (!s) return
      const w = el.clientWidth
      const h = el.clientHeight
      const sw = Math.max(w, (h * 9) / 16)
      const sh = (sw * 16) / 9
      s.style.width = `${sw}px`
      s.style.height = `${sh}px`
      s.style.left = `${(w - sw) / 2}px`
      s.style.top = `${(h - sh) / 2}px`
      s.style.setProperty('--stage-w', `${sw}px`)
      // nomes compridos diminuem até caber no cartãozinho
      const box = s.querySelector<HTMLElement>('.vopen__label')
      const text = box?.firstElementChild as HTMLElement | null
      if (box && text) {
        box.style.setProperty('--fit', '1')
        const room = box.clientWidth * 0.88
        if (text.offsetWidth > room) box.style.setProperty('--fit', String(room / text.offsetWidth))
      }
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(
    () => () => {
      tl.current?.kill()
    },
    [],
  )

  /** zoom no último quadro + fusão com a capa */
  const finish = (fast = false) => {
    if (step.current === 'zoom' || step.current === 'done') return
    step.current = 'zoom'
    const el = root.current!
    const q = gsap.utils.selector(el)
    tl.current?.kill()
    const fade = () =>
      gsap.to(el, {
        opacity: 0,
        duration: 0.6,
        delay: 0.75,
        ease: 'power1.inOut',
        onComplete: () => {
          step.current = 'done'
          onDone()
        },
      })
    if (fast || prefersReducedMotion()) {
      gsap.to(q('.vopen__cover'), {
        opacity: 1,
        duration: 0.35,
        onComplete: () => {
          onReveal()
          fade()
        },
      })
      return
    }
    tl.current = gsap
      .timeline({
        onComplete: () => {
          onReveal()
          fade()
        },
      })
      .to(stage.current, { scale: o.zoom.scale, duration: 1.7, ease: 'power2.inOut' }, 0)
      .to(q('.vopen__cover'), { opacity: 1, duration: 1.1, ease: 'power1.inOut' }, 0.6)
  }

  const start = () => {
    if (step.current !== 'idle') return
    step.current = 'playing'
    setStarted(true)
    const v = video.current!
    const q = gsap.utils.selector(root.current!)
    gsap.to(q('.vopen__hint'), { opacity: 0, duration: 0.25 })
    if (prefersReducedMotion()) {
      finish(true)
      return
    }
    v.play()
      .then(() => {
        // os nomes saem quando o cartãozinho começa a se mexer
        tl.current = gsap.timeline().to(q('.vopen__label'), { opacity: 0, duration: 0.45, ease: 'power1.in' }, Math.max(0, o.labelUntil - v.currentTime))
      })
      .catch(() => finish(true))
  }

  const skip = () => {
    const v = video.current
    if (v && !v.paused) v.pause()
    finish(true)
  }

  return (
    <div ref={root} className="vopen" style={{ '--vopen-poster': `url(${o.poster})` } as CSSProperties}>
      <div ref={stage} className="vopen__stage" style={{ transformOrigin: `${o.zoom.originX}% ${o.zoom.originY}%` }}>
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
        {label && (
          <span
            className="vopen__label"
            aria-hidden="true"
            style={{ left: `${o.label.left}%`, top: `${o.label.top}%`, width: `${o.label.width}%`, height: `${o.label.height}%` }}
          >
            <span>{label}</span>
          </span>
        )}
      </div>
      <img className="vopen__cover" src={art.cover} alt="" aria-hidden="true" />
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
