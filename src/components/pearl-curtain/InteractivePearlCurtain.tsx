import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import { PearlCurtainEngine } from './engine'
import { PearlMonogram } from './PearlMonogram'
import { DEFAULT_PARAMS, type PearlCurtainParams, type PearlCurtainStats } from './types'
import './InteractivePearlCurtain.css'

export interface InteractivePearlCurtainHandle {
  /** Abre a cortina (o mesmo que tocar no botão). */
  open: () => void
  /** Motor em execução (null depois de aberta). */
  engine: () => PearlCurtainEngine | null
}

export interface InteractivePearlCurtainProps {
  /** Conteúdo do convite, revelado na abertura. Itens com `data-curtain-reveal` surgem em sequência. */
  children: ReactNode
  params?: Partial<PearlCurtainParams>
  /** Iniciais do monograma padrão. */
  initials?: [string, string]
  /** Troca o monograma padrão por outro elemento. */
  monogram?: ReactNode
  buttonLabel?: string
  /** Fundo atrás das pérolas (qualquer valor CSS de `background`). */
  backdrop?: string
  onOpenStart?: () => void
  onOpened?: () => void
  onStats?: (s: PearlCurtainStats) => void
  /** Expõe o motor em `window.__pearlCurtain` (demonstração e testes). */
  exposeDebug?: boolean
  ref?: Ref<InteractivePearlCurtainHandle>
}

type Phase = 'closed' | 'opening' | 'opened'

export function InteractivePearlCurtain({
  children,
  params,
  initials = ['A', 'L'],
  monogram,
  buttonLabel = 'Toque para abrir',
  backdrop,
  onOpenStart,
  onOpened,
  onStats,
  exposeDebug,
  ref,
}: InteractivePearlCurtainProps) {
  const overlay = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ui = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const engine = useRef<PearlCurtainEngine | null>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [phase, setPhase] = useState<Phase>('closed')
  const phaseRef = useRef<Phase>('closed')
  const callbacks = useRef({ onOpenStart, onOpened, onStats })
  const paramsKey = JSON.stringify(params ?? {})
  const paramsRef = useRef(params)
  // guarda as props mais recentes para o motor e a linha do tempo
  useLayoutEffect(() => {
    callbacks.current = { onOpenStart, onOpened, onStats }
    paramsRef.current = params
  })

  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  // cria o motor e trava a rolagem enquanto a cortina está fechada
  useLayoutEffect(() => {
    if (!overlay.current || !canvas.current) return
    let eng: PearlCurtainEngine | null = null
    try {
      eng = new PearlCurtainEngine(overlay.current, canvas.current, paramsRef.current, {
        reducedMotion: reduced.current,
        onStats: (s) => callbacks.current.onStats?.(s),
      })
    } catch {
      // sem canvas 2D: a cortina vira só o fundo com o botão
    }
    engine.current = eng
    eng?.start()
    if (exposeDebug) (window as unknown as { __pearlCurtain?: PearlCurtainEngine | null }).__pearlCurtain = eng
    const unlock = lockScroll()
    return () => {
      timeline.current?.kill()
      eng?.destroy()
      engine.current = null
      unlock()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // parâmetros ajustados em tempo real (painel de desenvolvimento)
  useEffect(() => {
    engine.current?.setParams(paramsRef.current ?? {})
  }, [paramsKey])

  const finish = () => {
    phaseRef.current = 'opened'
    engine.current?.destroy()
    engine.current = null
    if (exposeDebug) (window as unknown as { __pearlCurtain?: unknown }).__pearlCurtain = null
    document.documentElement.classList.remove('ipc-locked')
    setPhase('opened')
    content.current?.focus({ preventScroll: true })
    callbacks.current.onOpened?.()
  }

  const open = () => {
    if (phaseRef.current !== 'closed') return
    phaseRef.current = 'opening'
    setPhase('opening')
    callbacks.current.onOpenStart?.()
    const dur = Math.max(0.6, params?.openDuration ?? DEFAULT_PARAMS.openDuration)
    const reveal = content.current?.querySelectorAll('[data-curtain-reveal]') ?? []
    const tl = gsap.timeline({ onComplete: finish })
    timeline.current = tl

    if (reduced.current || !engine.current) {
      // movimento reduzido: só um esmaecer suave, sem balanço
      tl.to(overlay.current, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 0)
      tl.fromTo(content.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 0)
      if (reveal.length) tl.fromTo(reveal, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.1)
      return
    }

    const st = { part: 0, slide: 0 }
    const apply = () => engine.current?.setOpening(st.part, st.slide)
    tl.to(ui.current, { opacity: 0, y: -10, scale: 0.96, duration: 0.6, ease: 'power2.out' }, 0)
    // 1. os fios do centro se afastam delicadamente
    tl.to(st, { part: 1, duration: dur * 0.3, ease: 'sine.inOut', onUpdate: apply }, 0.1)
    // 2. as metades deslizam para as laterais (a física cuida do balanço)
    tl.to(st, { slide: 1, duration: dur * 0.74, ease: 'power2.inOut', onUpdate: apply }, dur * 0.22)
    // 3. o fundo some e o convite aparece aos poucos
    tl.to(light.current, { opacity: 0, duration: dur * 0.5, ease: 'power1.inOut' }, dur * 0.25)
    tl.to(back.current, { opacity: 0, duration: dur * 0.5, ease: 'power1.inOut' }, dur * 0.25)
    tl.fromTo(
      content.current,
      { opacity: 0, scale: 1.03, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: dur * 0.62, ease: 'power2.out', clearProps: 'transform' },
      dur * 0.3,
    )
    if (reveal.length) {
      tl.fromTo(
        reveal,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: dur * 0.3, ease: 'power2.out', stagger: Math.min(0.12, (dur * 0.3) / reveal.length), clearProps: 'transform' },
        dur * 0.48,
      )
    }
    // 4. o que sobrou da cortina some
    tl.to(canvas.current, { opacity: 0, duration: dur * 0.16, ease: 'power1.in' }, dur * 0.86)
  }

  useImperativeHandle(ref, () => ({ open, engine: () => engine.current }))

  return (
    <div className="ipc-root" data-phase={phase}>
      <div className="ipc-content" ref={content} tabIndex={-1} inert={phase === 'closed'} aria-hidden={phase === 'closed' || undefined}>
        {children}
      </div>
      {phase !== 'opened' && (
        <div className="ipc" ref={overlay} data-testid="pearl-curtain">
          <div className="ipc__backdrop" ref={back} style={backdrop ? { background: backdrop } : undefined} />
          <canvas className="ipc__canvas" ref={canvas} aria-hidden="true" />
          <div className="ipc__light" ref={light} />
          <div className="ipc__ui" ref={ui}>
            <div className="ipc__monogram">{monogram ?? <PearlMonogram initials={initials} />}</div>
            <button type="button" className="ipc__open" onClick={open} disabled={phase !== 'closed'} autoFocus>
              <span>{buttonLabel}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Trava a rolagem do documento (inclusive o "elástico" do iOS). */
function lockScroll() {
  const html = document.documentElement
  html.classList.add('ipc-locked')
  return () => html.classList.remove('ipc-locked')
}
