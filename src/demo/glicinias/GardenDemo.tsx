import { useRef, useState } from 'react'
import {
  DEFAULT_PARAMS,
  FloralCurtainDevPanel,
  InteractiveFloralCurtain,
  type FloralCurtainParams,
  type FloralCurtainStats,
  type InteractiveFloralCurtainHandle,
} from '../../components/floral-curtain'

/** Página de demonstração da cortina de glicínias. `?painel=0` esconde o painel. */
export function GardenDemo() {
  const search = new URLSearchParams(window.location.search)
  const showPanel = search.get('painel') !== '0'
  const [params, setParams] = useState<FloralCurtainParams>(DEFAULT_PARAMS)
  const [stats, setStats] = useState<FloralCurtainStats | null>(null)
  const [round, setRound] = useState(0)
  const curtain = useRef<InteractiveFloralCurtainHandle>(null)

  return (
    <>
      <InteractiveFloralCurtain key={round} ref={curtain} params={params} initials={['H', 'R']} onStats={showPanel ? setStats : undefined} exposeDebug>
        <SampleInvite />
      </InteractiveFloralCurtain>
      {showPanel && (
        <FloralCurtainDevPanel
          params={params}
          onChange={(p) => setParams((prev) => ({ ...prev, ...p }))}
          stats={stats}
          onOpen={() => curtain.current?.open()}
          onReset={() => {
            window.scrollTo({ top: 0 })
            setRound((r) => r + 1)
          }}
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
          Convidamos você para celebrar conosco o dia em que vamos dizer sim, entre as glicínias do jardim.
        </p>
      </section>
      <section className="demo-invite__block" data-curtain-reveal>
        <h2>Cerimônia</h2>
        <p>Jardim da Quinta das Glicínias</p>
        <p>Estrada do Vale, 400</p>
      </section>
      <section className="demo-invite__block" data-curtain-reveal>
        <h2>Confirme sua presença</h2>
        <p>Até 10 de agosto de 2027</p>
        <button type="button" className="demo-btn">
          Confirmar presença
        </button>
      </section>
      <footer className="demo-invite__foot">Página de demonstração da cortina de glicínias · Celebrio</footer>
    </main>
  )
}
