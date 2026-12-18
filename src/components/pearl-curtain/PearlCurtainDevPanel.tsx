import { useState } from 'react'
import { DEFAULT_PARAMS, type PearlCurtainParams, type PearlCurtainStats } from './types'
import './PearlCurtainDevPanel.css'

/**
 * Painel TEMPORÁRIO de desenvolvimento: ajusta a cortina em tempo real.
 * Não vai para o convite publicado; só a página de demonstração o usa.
 */

type NumKey = { [K in keyof PearlCurtainParams]: PearlCurtainParams[K] extends number ? K : never }[keyof PearlCurtainParams]
type AutoKey = 'strandCount' | 'pearlsPerStrand' | 'pearlSize'

interface Slider {
  key: NumKey | AutoKey
  label: string
  min: number
  max: number
  step: number
  auto?: number // valor inicial ao desligar o "auto"
}

const SLIDERS: Slider[] = [
  { key: 'strandCount', label: 'Fios', min: 10, max: 220, step: 1, auto: 80 },
  { key: 'pearlsPerStrand', label: 'Pérolas por fio', min: 6, max: 120, step: 1, auto: 60 },
  { key: 'pearlSize', label: 'Tamanho da pérola (px)', min: 4, max: 28, step: 0.5, auto: 10 },
  { key: 'sizeVariation', label: 'Variação de tamanho', min: 0, max: 0.4, step: 0.01 },
  { key: 'pearlSpacing', label: 'Espaço entre pérolas', min: 1.02, max: 3, step: 0.01 },
  { key: 'iridescence', label: 'Madrepérola', min: 0, max: 1, step: 0.01 },
  { key: 'gravity', label: 'Gravidade', min: 200, max: 6000, step: 50 },
  { key: 'damping', label: 'Amortecimento', min: 0, max: 0.15, step: 0.002 },
  { key: 'interactionStrength', label: 'Intensidade do toque', min: 0, max: 2, step: 0.05 },
  { key: 'interactionRadius', label: 'Raio do toque (px)', min: 8, max: 120, step: 1 },
  { key: 'breeze', label: 'Brisa', min: 0, max: 1.5, step: 0.05 },
  { key: 'threadOpacity', label: 'Fio de sustentação', min: 0, max: 1, step: 0.01 },
  { key: 'openDuration', label: 'Duração da abertura (s)', min: 0.8, max: 7, step: 0.1 },
]

export interface PearlCurtainDevPanelProps {
  params: PearlCurtainParams
  onChange: (next: Partial<PearlCurtainParams>) => void
  stats?: PearlCurtainStats | null
  onOpen?: () => void
  onReset?: () => void
  backdrop: string
  onBackdrop: (v: string) => void
  backdrops: { label: string; value: string }[]
}

export function PearlCurtainDevPanel({ params, onChange, stats, onOpen, onReset, backdrop, onBackdrop, backdrops }: PearlCurtainDevPanelProps) {
  const [open, setOpen] = useState(true)
  const [copied, setCopied] = useState(false)

  return (
    <aside className={`pcdev${open ? ' is-open' : ''}`} data-pearl-ignore onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="pcdev__toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Fechar painel' : 'Ajustes'}
      </button>
      {open && (
        <div className="pcdev__body">
          {stats && (
            <p className="pcdev__stats" data-testid="pcdev-stats">
              {stats.fps} fps · {stats.workMs} ms · {stats.strands} fios · {stats.pearls} pérolas · dpr {stats.dpr} · qualidade {stats.qualityLevel}
            </p>
          )}
          {SLIDERS.map((s) => {
            const raw = params[s.key]
            const isAuto = raw === 'auto'
            const value = isAuto ? (s.key === 'pearlSize' && stats ? stats.pearlSize : (s.auto ?? s.min)) : (raw as number)
            return (
              <label key={s.key} className="pcdev__row">
                <span className="pcdev__label">
                  {s.label}
                  <output>{isAuto ? 'auto' : Number(value).toFixed(s.step < 0.1 ? 3 : s.step < 1 ? 1 : 0)}</output>
                </span>
                <span className="pcdev__ctrl">
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={value}
                    disabled={isAuto}
                    onChange={(e) => onChange({ [s.key]: Number(e.target.value) } as Partial<PearlCurtainParams>)}
                  />
                  {s.auto !== undefined && (
                    <span className="pcdev__auto">
                      <input
                        type="checkbox"
                        checked={isAuto}
                        onChange={(e) =>
                          onChange({ [s.key]: e.target.checked ? 'auto' : s.key === 'pearlSize' && stats ? stats.pearlSize : s.key === 'strandCount' && stats ? stats.strands : s.auto } as Partial<PearlCurtainParams>)
                        }
                      />
                      auto
                    </span>
                  )}
                </span>
              </label>
            )
          })}
          <div className="pcdev__row">
            <span className="pcdev__label">Camadas</span>
            <span className="pcdev__ctrl">
              {[1, 2].map((n) => (
                <label key={n} className="pcdev__auto">
                  <input type="radio" name="pcdev-layers" checked={params.layers === n} onChange={() => onChange({ layers: n as 1 | 2 })} />
                  {n}
                </label>
              ))}
            </span>
          </div>
          <div className="pcdev__row">
            <span className="pcdev__label">Paleta</span>
            <span className="pcdev__ctrl pcdev__palette">
              {params.palette.map((c, i) => (
                <input
                  key={i}
                  type="color"
                  value={c}
                  aria-label={`Cor ${i + 1}`}
                  onChange={(e) => onChange({ palette: params.palette.map((p, k) => (k === i ? e.target.value : p)) })}
                />
              ))}
            </span>
          </div>
          <div className="pcdev__row">
            <span className="pcdev__label">Fundo</span>
            <select value={backdrop} onChange={(e) => onBackdrop(e.target.value)}>
              {backdrops.map((b) => (
                <option key={b.label} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          <div className="pcdev__actions">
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
