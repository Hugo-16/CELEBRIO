import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import type { FabricCurtainEngine } from './engine'
import { FloralMonogram } from '../floral-curtain/FloralMonogram'
import { DEFAULT_FABRIC_PARAMS, type FabricCurtainParams, type FabricCurtainStats } from './types'
import '../floral-curtain/InteractiveFloralCurtain.css'
import './InteractiveFabricCurtain.css'

export interface InteractiveFabricCurtainHandle {
  open: () => void
  engine: () => FabricCurtainEngine | null
}

export interface InteractiveFabricCurtainProps {
  /** Conteúdo do convite, revelado na abertura. Itens com `data-curtain-reveal` surgem em sequência. */
  children: ReactNode
  params?: Partial<FabricCurtainParams>
  initials?: [string, string]
  monogram?: ReactNode
  buttonLabel?: string
  onOpenStart?: () => void
  onOpened?: () => void
  onStats?: (s: FabricCurtainStats) => void
  /** Expõe o motor em `window.__fabricCurtain` (demonstração e testes). */
  exposeDebug?: boolean
  ref?: Ref<InteractiveFabricCurtainHandle>
}

type Phase = 'closed' | 'opening' | 'opened'

/**
 * Abertura de convite com uma cortina de tecido (veludo) presa num varão.
 * O dedo ondula o pano; ao abrir, as argolas correm pelo varão e a cortina
 * sai inteira de cena, como a de glicínias. O convite aparece atrás.
 */
export function InteractiveFabricCurtain({
  children,
  params,
  initials = ['A', 'L'],
  monogram,
  buttonLabel = 'Toque para abrir',
  onOpenStart,
  onOpened,
  onStats,
  exposeDebug,
  ref,
}: InteractiveFabricCurtainProps) {
  const overlay = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ui = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const engine = useRef<FabricCurtainEngine | null>(null)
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

  useLayoutEffect(() => {
    const html = document.documentElement
    html.classList.add('ifc-locked')
    let eng: FabricCurtainEngine | null = null
    let cancelled = false
    void (async () => {
      try {
        const { FabricCurtainEngine } = await import('./engine')
        if (cancelled || !overlay.current || !canvas.current) return
        eng = new FabricCurtainEngine(overlay.current, canvas.current, paramsRef.current, {
          reducedMotion: reduced.current,
          onStats: (s) => callbacks.current.onStats?.(s),
          onReady: () => setLoaded(true),
        })
        await eng.init()
        if (cancelled) return
        engine.current = eng
        if (exposeDebug)
          (
            window as unknown as {
              __fabricCurtain?: FabricCurtainEngine | null
            }
          ).__fabricCurtain = eng
      } catch (err) {
        // sem WebGL: fica a parede com o monograma e o botão
        console.warn('Cortina de tecido indisponível', err)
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
      html.classList.remove('ifc-locked')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    engine.current?.setParams(paramsRef.current ?? {})
  }, [paramsKey])

  const stopPhysics = () => {
    engine.current?.destroy()
    engine.current = null
    if (exposeDebug) (window as unknown as { __fabricCurtain?: unknown }).__fabricCurtain = null
  }

  const finish = () => {
    phaseRef.current = 'opened'
    stopPhysics()
    document.documentElement.classList.remove('ifc-locked')
    setPhase('opened')
    content.current?.focus({ preventScroll: true })
    callbacks.current.onOpened?.()
  }

  const open = () => {
    if (phaseRef.current !== 'closed') return
    phaseRef.current = 'opening'
    setPhase('opening')
    callbacks.current.onOpenStart?.()
    const dur = Math.max(1, params?.openDuration ?? DEFAULT_FABRIC_PARAMS.openDuration)
    const reveal = content.current?.querySelectorAll('[data-curtain-reveal]') ?? []
    // relógio real (não os quadros): num aparelho lento a abertura fica menos fluida, não arrastada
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
      tl.to(overlay.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 0)
      tl.fromTo(content.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 0)
      if (reveal.length) tl.fromTo(reveal, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.1)
      return
    }

    const st = { slide: 0, cam: 1 }
    let cleared = false
    const apply = () => {
      const eng = engine.current
      if (!eng) return
      eng.setOpening(st.slide, st.cam)
      // a física para assim que nenhum pedaço de pano está mais na tela
      if (!cleared && st.slide > 0.7 && eng.isClear()) {
        cleared = true
        gsap.to(canvas.current, { opacity: 0, duration: 0.25, onComplete: stopPhysics })
      }
    }
    tl.to(ui.current, { opacity: 0, y: -12, scale: 0.97, duration: 0.5, ease: 'power2.out' }, 0)
    // 1. as argolas correm pelo varão até a cortina sair inteira de cena
    tl.to(st, { slide: 1, duration: dur * 0.82, ease: 'sine.inOut', onUpdate: apply }, 0.1)
    // 2. a câmera aproxima de leve, como quem entra
    tl.to(st, { cam: 1.12, duration: dur * 0.85, ease: 'power1.inOut', onUpdate: apply }, dur * 0.12)
    // 3. o convite aparece atrás do pano enquanto ele abre
    tl.to(wall.current, { opacity: 0, duration: dur * 0.45, ease: 'power1.inOut' }, dur * 0.15)
    tl.fromTo(
      content.current,
      { opacity: 0, scale: 1.03, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: dur * 0.55, ease: 'power2.out', clearProps: 'transform' },
      dur * 0.25,
    )
    if (reveal.length) {
      tl.fromTo(
        reveal,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: dur * 0.3, ease: 'power2.out', stagger: Math.min(0.12, (dur * 0.3) / reveal.length), clearProps: 'transform' },
        dur * 0.45,
      )
    }
    tl.to(canvas.current, { opacity: 0, duration: dur * 0.14, ease: 'power1.in' }, dur * 0.86)
  }

  useImperativeHandle(ref, () => ({ open, engine: () => engine.current }))

  return (
    <div className="ifab-root" data-phase={phase}>
      <div className="ifab-content" ref={content} tabIndex={-1} inert={phase === 'closed'} aria-hidden={phase === 'closed' || undefined}>
        {children}
      </div>
      {phase !== 'opened' && (
        <div className="ifab" ref={overlay} data-testid="fabric-curtain" data-loaded={loaded || undefined} data-phase={phase}>
          <div className="ifab__wall" ref={wall} />
          <canvas className="ifab__canvas" ref={canvas} aria-hidden="true" />
          <div className="ifc__ui ifab__ui" ref={ui}>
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
