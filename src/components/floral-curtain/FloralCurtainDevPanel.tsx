import { useState } from 'react'
import { DEFAULT_PARAMS, type FloralCurtainParams, type FloralCurtainStats } from './types'
import './FloralCurtainDevPanel.css'

/**
 * Painel de DESENVOLVIMENTO: ajusta a cortina em tempo real.
 * Só a página de demonstração o usa; não vai para o convite publicado.
 */

type NumKey = { [K in keyof FloralCurtainParams]: FloralCurtainParams[K] extends number ? K : never }[keyof FloralCurtainParams]

interface Slider {
  key: NumKey | 'branchCount'
  label: string
  min: number
  max: number
  step: number
  auto?: number
}

const SLIDERS: Slider[] = [
  { key: 'branchCount', label: 'Quantidade de ramos (camada do meio)', min: 2, max: 40, step: 1, auto: 8 },
  { key: 'flowerDensity', label: 'Densidade das flores', min: 0, max: 1, step: 0.01 },
  { key: 'branchLength', label: 'Comprimento dos ramos', min: 0.45, max: 1.5, step: 0.01 },
  { key: 'breeze', label: 'Brisa', min: 0, max: 1.5, step: 0.05 },
  { key: 'gravity', label: 'Gravidade', min: 300, max: 5000, step: 50 },
  { key: 'elasticity', label: 'Elasticidade', min: 0, max: 1, step: 0.01 },
  { key: 'damping', label: 'Amortecimento', min: 0, max: 0.15, step: 0.002 },
  { key: 'interactionRadius', label: 'Raio de interação (px)', min: 8, max: 140, step: 1 },
  { key: 'interactionStrength', label: 'Força do toque', min: 0, max: 2, step: 0.05 },
  { key: 'depth', label: 'Profundidade', min: 0, max: 1, step: 0.01 },
  { key: 'lighting', label: 'Iluminação', min: 0.5, max: 1.5, step: 0.01 },
  { key: 'openDuration', label: 'Duração da abertura (s)', min: 0.8, max: 8, step: 0.1 },
  { key: 'colorStrength', label: 'Intensidade da cor', min: 0, max: 1, step: 0.01 },
]

/** atalhos de cor (o seletor aceita qualquer outra) */
const FLOWER_COLORS = [
  { label: 'Branco natural', value: '#ffffff' },
  { label: 'Lilás', value: '#b49bd8' },
  { label: 'Rosa', value: '#f0b3c4' },
  { label: 'Champanhe', value: '#f1dcb8' },
  { label: 'Azul', value: '#a7bbe8' },
]

export interface FloralCurtainDevPanelProps {
  params: FloralCurtainParams
  onChange: (next: Partial<FloralCurtainParams>) => void
  stats?: FloralCurtainStats | null
  onOpen?: () => void
  onReset?: () => void
}

export function FloralCurtainDevPanel({ params, onChange, stats, onOpen, onReset }: FloralCurtainDevPanelProps) {
  const [open, setOpen] = useState(() => window.innerWidth > 700)
  const [copied, setCopied] = useState(false)

  return (
    <aside className={`fcdev${open ? ' is-open' : ''}`} data-floral-ignore onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="fcdev__toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Fechar painel' : 'Ajustes'}
      </button>
      {open && (
        <div className="fcdev__body">
          {stats && (
            <p className="fcdev__stats" data-testid="fcdev-stats">
              {stats.fps} fps · {stats.workMs} ms · ramos {stats.branches.join('/')} · atlas {stats.atlas} · dpr {stats.dpr} · qualidade {stats.qualityLevel}
            </p>
          )}
          {SLIDERS.map((s) => {
            const raw = params[s.key]
            const isAuto = raw === 'auto'
            const value = isAuto ? (stats?.branches[1] ?? s.auto ?? s.min) : (raw as number)
            return (
              <label key={s.key} className="fcdev__row">
                <span className="fcdev__label">
                  {s.label}
                  <output>{isAuto ? 'auto' : Number(value).toFixed(s.step < 0.01 ? 3 : s.step < 1 ? 2 : 0)}</output>
                </span>
                <span className="fcdev__ctrl">
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={value}
                    disabled={isAuto}
                    onChange={(e) => onChange({ [s.key]: Number(e.target.value) } as Partial<FloralCurtainParams>)}
                  />
                  {s.auto !== undefined && (
                    <span className="fcdev__auto">
                      <input
                        type="checkbox"
                        checked={isAuto}
                        onChange={(e) => onChange({ [s.key]: e.target.checked ? 'auto' : (stats?.branches[1] ?? s.auto) } as Partial<FloralCurtainParams>)}
                      />
                      auto
                    </span>
                  )}
                </span>
              </label>
            )
          })}
          <div className="fcdev__row">
            <span className="fcdev__label">
              Cor das flores
              <output>{params.flowerColor}</output>
            </span>
            <span className="fcdev__ctrl fcdev__colors">
              <input type="color" value={params.flowerColor} aria-label="Cor das flores" onChange={(e) => onChange({ flowerColor: e.target.value })} />
              {FLOWER_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className="fcdev__swatch"
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={params.flowerColor.toLowerCase() === c.value}
                  style={{ background: c.value }}
                  onClick={() => onChange({ flowerColor: c.value })}
                />
              ))}
            </span>
          </div>
          <div className="fcdev__actions">
            {onOpen && (
              <button type="button" onClick={onOpen}>
                Abrir
              </button>
            )}
            {onReset && (
              <button type="button" onClick={onReset}>
                Fechar de novo
              </button>
            )}
            <button type="button" onClick={() => onChange({ ...DEFAULT_PARAMS })}>
              Padrões
            </button>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(JSON.stringify(params, null, 2)).then(() => {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1500)
                })
              }}
            >
              {copied ? 'Copiado!' : 'Copiar ajustes'}
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
