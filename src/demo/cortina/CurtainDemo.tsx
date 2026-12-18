import { useRef, useState } from 'react'
import {
  DEFAULT_PARAMS,
  InteractivePearlCurtain,
  PearlCurtainDevPanel,
  type InteractivePearlCurtainHandle,
  type PearlCurtainParams,
  type PearlCurtainStats,
} from '../../components/pearl-curtain'

const BACKDROPS = [
  { label: 'Veludo champanhe', value: '' },
  {
    label: 'Vinho profundo',
    value: 'radial-gradient(120% 70% at 50% 28%, rgba(255,220,214,.18) 0%, rgba(0,0,0,0) 60%), radial-gradient(140% 110% at 50% 45%, #7a2e33 0%, #571c21 55%, #2c0c10 100%)',
  },
  {
    label: 'Índigo noturno',
    value: 'radial-gradient(120% 70% at 50% 28%, rgba(220,226,255,.18) 0%, rgba(0,0,0,0) 60%), radial-gradient(140% 110% at 50% 45%, #4a5296 0%, #2d3470 55%, #141838 100%)',
  },
  {
    label: 'Creme claro',
    value: 'radial-gradient(140% 110% at 50% 40%, #f7ecdc 0%, #e8d6bb 60%, #c9b08f 100%)',
  },
]

export function CurtainDemo() {
  const search = new URLSearchParams(window.location.search)
  const showPanel = search.get('painel') !== '0'
  const [params, setParams] = useState<PearlCurtainParams>(DEFAULT_PARAMS)
  const [stats, setStats] = useState<PearlCurtainStats | null>(null)
  const [round, setRound] = useState(0)
  const [backdrop, setBackdrop] = useState('')
  const curtain = useRef<InteractivePearlCurtainHandle>(null)

  return (
    <>
      <InteractivePearlCurtain
        key={round}
        ref={curtain}
        params={params}
        initials={['H', 'R']}
        backdrop={backdrop || undefined}
        onStats={showPanel ? setStats : undefined}
        exposeDebug
      >
        <SampleInvite />
      </InteractivePearlCurtain>
      {showPanel && (
        <PearlCurtainDevPanel
          params={params}
          onChange={(p) => setParams((prev) => ({ ...prev, ...p }))}
          stats={stats}
          onOpen={() => curtain.current?.open()}
          onReset={() => {
            window.scrollTo({ top: 0 })
            setRound((r) => r + 1)
          }}
          backdrop={backdrop}
          onBackdrop={setBackdrop}
          backdrops={BACKDROPS}
        />
      )}
    </>
  )
}

/** Convite de exemplo (conteúdo fictício, só para ver a revelação). */
function SampleInvite() {
  return (
    <main className="demo-invite" data-testid="convite">
      <section className="demo-invite__hero">
        <p className="demo-eyebrow" data-curtain-reveal>
          Com a bênção de Deus e de nossas famílias
        </p>
        <h1 className="demo-names" data-curtain-reveal>
          Helena <span>&amp;</span> Rafael
        </h1>
        <p className="demo-date" data-curtain-reveal>
          Sábado, 12 de setembro de 2027 · 16h30
        </p>
        <div className="demo-rule" data-curtain-reveal />
        <p className="demo-text" data-curtain-reveal>
          Convidamos você para celebrar conosco o dia em que vamos dizer sim.
        </p>
      </section>
      <section className="demo-invite__block" data-curtain-reveal>
        <h2>Cerimônia</h2>
        <p>Capela Nossa Senhora das Graças</p>
        <p>Rua das Flores, 120 · Centro</p>
      </section>
      <section className="demo-invite__block" data-curtain-reveal>
        <h2>Recepção</h2>
        <p>Casa Jardim Champanhe</p>
        <p>Logo após a cerimônia</p>
      </section>
      <section className="demo-invite__block" data-curtain-reveal>
        <h2>Confirme sua presença</h2>
        <p>Até 10 de agosto de 2027</p>
        <button type="button" className="demo-btn">
          Confirmar presença
        </button>
      </section>
      <footer className="demo-invite__foot">Página de demonstração da cortina de pérolas · Celebrio</footer>
    </main>
  )
}
