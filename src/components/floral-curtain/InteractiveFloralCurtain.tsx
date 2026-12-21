import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import type { FloralCurtainEngine } from './engine'
import { FloralMonogram } from './FloralMonogram'
import { DEFAULT_PARAMS, type FloralCurtainParams, type FloralCurtainStats } from './types'
import garden from './assets/jardim.webp?url'
import './InteractiveFloralCurtain.css'

export interface InteractiveFloralCurtainHandle {
  /** Abre a cortina (o mesmo que tocar em "Toque para entrar"). */
  open: () => void
  /** Motor em execução (null antes de carregar e depois de aberta). */
  engine: () => FloralCurtainEngine | null
}

export interface InteractiveFloralCurtainProps {
  /** Conteúdo do convite, revelado na abertura. Itens com `data-curtain-reveal` surgem em sequência. */
  children?: ReactNode
  params?: Partial<FloralCurtainParams>
  /** Iniciais do monograma padrão. */
  initials?: [string, string]
  /** Troca o monograma padrão por outro elemento. */
  monogram?: ReactNode
  buttonLabel?: string
  /** trava a rolagem da página enquanto fechada (desligue quando a cortina fica dentro de um celular de prévia). */
  lockPage?: boolean
  onOpenStart?: () => void
  onOpened?: () => void
  onStats?: (s: FloralCurtainStats) => void
  /** Expõe o motor em `window.__floralCurtain` (demonstração e testes). */
  exposeDebug?: boolean
  ref?: Ref<InteractiveFloralCurtainHandle>
}

type Phase = 'closed' | 'opening' | 'opened'

/**
 * Abertura de convite com uma cortina de glicínias brancas que reage ao dedo
 * e ao mouse. O motor (PixiJS + física Verlet) é carregado sob demanda: o
 * monograma e o botão aparecem na hora, e as flores surgem quando o atlas chega.
 */
export function InteractiveFloralCurtain({
  children,
  params,
  initials = ['A', 'L'],
  monogram,
  buttonLabel = 'Toque para entrar',
  lockPage = true,
  onOpenStart,
  onOpened,
  onStats,
  exposeDebug,
  ref,
}: InteractiveFloralCurtainProps) {
  const overlay = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ui = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const engine = useRef<FloralCurtainEngine | null>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const clock = useRef(0)
  const [phase, setPhase] = useState<Phase>('closed')
  const [loaded, setLoaded] = useState(false)
  const phaseRef = useRef<Phase>('closed')
  const callbacks = useRef({ onOpenStart, onOpened, onStats })
  const paramsKey = JSON.stringify(params ?? {})
  const paramsRef = useRef(params)
  useLayoutEffect(() => {
    callbacks.current = { onOpenStart, onOpened, onStats }
    paramsRef.current = params
  })

  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  // carrega o motor (Pixi só entra no pacote desta tela) e trava a rolagem
  useLayoutEffect(() => {
    const unlock = lockPage ? lockScroll() : () => {}
    let eng: FloralCurtainEngine | null = null
    let cancelled = false
    void (async () => {
      try {
        const { FloralCurtainEngine } = await import('./engine')
        if (cancelled || !overlay.current || !canvas.current) return
        eng = new FloralCurtainEngine(overlay.current, canvas.current, paramsRef.current, {
          reducedMotion: reduced.current,
          onStats: (s) => callbacks.current.onStats?.(s),
          onReady: () => setLoaded(true),
        })
        await eng.init()
        if (cancelled) return
        engine.current = eng
        if (exposeDebug) (window as unknown as { __floralCurtain?: FloralCurtainEngine | null }).__floralCurtain = eng
      } catch (err) {
        // sem WebGL: fica o jardim de fundo com o monograma e o botão
        console.warn('Cortina de glicínias indisponível', err)
        eng?.destroy()
        eng = null
      }
    })()
    return () => {
      cancelled = true
      cancelAnimationFrame(clock.current)
      timeline.current?.kill()
      timeline.current = null
      eng?.destroy()
      engine.current = null
      unlock()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    engine.current?.setParams(paramsRef.current ?? {})
  }, [paramsKey])

  const stopPhysics = () => {
    engine.current?.destroy()
    engine.current = null
    if (exposeDebug) (window as unknown as { __floralCurtain?: unknown }).__floralCurtain = null
  }

  const finish = () => {
    phaseRef.current = 'opened'
    stopPhysics()
    if (lockPage) document.documentElement.classList.remove('ifc-locked')
    setPhase('opened')
    if (children) content.current?.focus({ preventScroll: true })
    callbacks.current.onOpened?.()
  }

  const open = () => {
    if (phaseRef.current !== 'closed') return
    phaseRef.current = 'opening'
    setPhase('opening')
    callbacks.current.onOpenStart?.()
    const dur = Math.max(0.8, params?.openDuration ?? DEFAULT_PARAMS.openDuration)
    const reveal = content.current?.querySelectorAll('[data-curtain-reveal]') ?? []
    // A linha do tempo anda pelo relógio real, não pelos quadros: o GSAP
    // desacelera tudo quando um quadro passa de 0,5 s ("lag smoothing"), o que num
    // aparelho lento deixaria a abertura arrastada (ou parada) em vez de só menos fluida.
    const tl = gsap.timeline({ paused: true, onComplete: finish })
    timeline.current = tl
    const t0 = performance.now()
    const tick = (now: number) => {
      if (timeline.current !== tl) return
      tl.time(Math.min(tl.duration(), (now - t0) / 1000))
      if (tl.progress() < 1) clock.current = requestAnimationFrame(tick)
    }
    clock.current = requestAnimationFrame(tick)

    if (reduced.current || !engine.current) {
      // movimento reduzido (ou sem WebGL): só um esmaecer suave
      tl.to(overlay.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 0)
      tl.fromTo(content.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 0)
      if (reveal.length) tl.fromTo(reveal, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.1)
      return
    }

    const st = { part: 0, slide: 0, cam: 1 }
    let cleared = false
    const apply = () => {
      const eng = engine.current
      if (!eng) return
      eng.setOpening(st.part, st.slide, st.cam)
      // 6. a física para assim que nenhum ramo está mais na tela
      if (!cleared && st.slide > 0.6 && eng.isClear()) {
        cleared = true
        gsap.to(canvas.current, { opacity: 0, duration: 0.25, onComplete: stopPhysics })
      }
    }
    tl.to(ui.current, { opacity: 0, y: -12, scale: 0.97, duration: 0.6, ease: 'power2.out' }, 0)
    // 1. os ramos do centro começam a se afastar
    tl.to(st, { part: 1, duration: dur * 0.3, ease: 'sine.inOut', onUpdate: apply }, 0.1)
    // 2-3. a cortina abre para as laterais; a física mantém o balanço
    tl.to(st, { slide: 1, duration: dur * 0.8, ease: 'sine.inOut', onUpdate: apply }, dur * 0.16)
    // 4. a câmera entra no jardim
    tl.to(st, { cam: 1.14, duration: dur * 0.85, ease: 'power1.inOut', onUpdate: apply }, dur * 0.12)
    tl.to(back.current, { scale: 1.1, duration: dur * 0.85, ease: 'power1.inOut' }, dur * 0.12)
    tl.to(light.current, { opacity: 0, duration: dur * 0.5, ease: 'power1.inOut' }, dur * 0.3)
    tl.to(back.current, { opacity: 0, duration: dur * 0.45, ease: 'power1.inOut' }, dur * 0.42)
    // 5. o convite aparece
    tl.fromTo(
      content.current,
      { opacity: 0, scale: 1.035, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: dur * 0.6, ease: 'power2.out', clearProps: 'transform' },
      dur * 0.36,
    )
    if (reveal.length) {
      tl.fromTo(
        reveal,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: dur * 0.3, ease: 'power2.out', stagger: Math.min(0.12, (dur * 0.3) / reveal.length), clearProps: 'transform' },
        dur * 0.5,
      )
    }
    tl.to(canvas.current, { opacity: 0, duration: dur * 0.14, ease: 'power1.in' }, dur * 0.86)
  }

  useImperativeHandle(ref, () => ({ open, engine: () => engine.current }))

  return (
    <div className="ifc-root" data-phase={phase}>
      <div className="ifc-content" ref={content} tabIndex={-1} inert={phase === 'closed'} aria-hidden={phase === 'closed' || undefined}>
        {children}
      </div>
      {phase !== 'opened' && (
        <div className="ifc" ref={overlay} data-testid="floral-curtain" data-loaded={loaded || undefined}>
          <div className="ifc__backdrop" ref={back} style={{ backgroundImage: `url(${garden})` }} />
          <canvas className="ifc__canvas" ref={canvas} aria-hidden="true" />
          <div className="ifc__light" ref={light} />
          <div className="ifc__ui" ref={ui}>
            <div className="ifc__monogram">{monogram ?? <FloralMonogram initials={initials} />}</div>
            <button type="button" className="ifc__open" onClick={open} disabled={phase !== 'closed'}>
              <span>{buttonLabel}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function lockScroll() {
  const html = document.documentElement
  html.classList.add('ifc-locked')
  return () => html.classList.remove('ifc-locked')
}
