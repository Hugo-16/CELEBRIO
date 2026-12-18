import { useState } from 'react'
import { DEFAULT_FABRIC_PARAMS, FABRIC_COLORS, type FabricCurtainParams, type FabricCurtainStats, type TiebackKind } from './types'
import '../floral-curtain/FloralCurtainDevPanel.css'
import './FabricCurtainDevPanel.css'

/**
 * Painel de DESENVOLVIMENTO da cortina de tecido: tecido, acessório, varão,
 * cor e ajustes finos em tempo real. Só a página de demonstração o usa.
 */

type NumKey = {
  [K in keyof FabricCurtainParams]: FabricCurtainParams[K] extends number ? K : never
}[keyof FabricCurtainParams]

const SLIDERS: {
  key: NumKey
  label: string
  min: number
  max: number
  step: number
}[] = [
  { key: 'folds', label: 'Dobras em cada lado', min: 3, max: 20, step: 1 },
  {
    key: 'foldDepth',
    label: 'Profundidade das dobras',
    min: 0,
    max: 1.6,
    step: 0.01,
  },
  { key: 'sheen', label: 'Brilho do tecido', min: 0, max: 1.6, step: 0.01 },
  { key: 'lighting', label: 'Luz', min: 0.5, max: 1.5, step: 0.01 },
  {
    key: 'tieHeight',
    label: 'Altura da abraçadeira',
    min: 0.3,
    max: 0.8,
    step: 0.01,
  },
  { key: 'breeze', label: 'Brisa', min: 0, max: 1.5, step: 0.05 },
  { key: 'gravity', label: 'Gravidade', min: 400, max: 4000, step: 50 },
  { key: 'damping', label: 'Amortecimento', min: 0, max: 0.15, step: 0.002 },
  {
    key: 'interactionRadius',
    label: 'Raio do toque (px)',
    min: 20,
    max: 160,
    step: 1,
  },
  {
    key: 'interactionStrength',
    label: 'Força do toque',
    min: 0,
    max: 2,
    step: 0.05,
  },
  {
    key: 'openDuration',
    label: 'Duração da abertura (s)',
    min: 1.5,
    max: 9,
    step: 0.1,
  },
]

const TIEBACKS: { value: TiebackKind; label: string }[] = [
  { value: 'borla', label: 'Borla' },
  { value: 'laco', label: 'Laço de cetim' },
  { value: 'nenhum', label: 'Sem abraçadeira' },
]

export interface FabricCurtainDevPanelProps {
  params: FabricCurtainParams
  onChange: (next: Partial<FabricCurtainParams>) => void
  stats?: FabricCurtainStats | null
  onOpen?: () => void
  onReset?: () => void
}

export function FabricCurtainDevPanel({ params, onChange, stats, onOpen, onReset }: FabricCurtainDevPanelProps) {
  const [open, setOpen] = useState(() => window.innerWidth > 700)
  const [copied, setCopied] = useState(false)
  const pickerValue = params.color === 'original' ? '#5e1020' : params.color

  return (
    <aside className={`fcdev${open ? ' is-open' : ''}`} data-floral-ignore onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="fcdev__toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Fechar painel' : 'Ajustes'}
      </button>
      {open && (
        <div className="fcdev__body" data-testid="fabric-panel">
          {stats && (
            <p className="fcdev__stats">
              {stats.fps} fps · {stats.workMs} ms · {stats.points} pontos · dpr {stats.dpr} · qualidade {stats.qualityLevel}
            </p>
          )}
          <label className="fcdev__row">
            <span className="fcdev__label">Tecido</span>
            <select
              value={params.fabric}
              onChange={(e) =>
                onChange({
                  fabric: e.target.value as FabricCurtainParams['fabric'],
                })
              }
            >
              <option value="veludo">Veludo</option>
              <option disabled>Seda, linho, voil... (quando gerar as fotos)</option>
            </select>
          </label>
          <div className="fcdev__row">
            <span className="fcdev__label">Acessório</span>
            <span className="fcdev__ctrl fcdev__choices">
              {TIEBACKS.map((t) => (
                <button key={t.value} type="button" aria-pressed={params.tieback === t.value} onClick={() => onChange({ tieback: t.value })}>
                  {t.label}
                </button>
              ))}
            </span>
          </div>
          <div className="fcdev__row">
            <span className="fcdev__label">Varão</span>
            <span className="fcdev__ctrl fcdev__choices">
              <button type="button" aria-pressed={params.rod === 'dourado'} onClick={() => onChange({ rod: 'dourado' })}>
                Dourado
              </button>
              <button type="button" aria-pressed={params.rod === 'nenhum'} onClick={() => onChange({ rod: 'nenhum' })}>
                Sem varão
              </button>
            </span>
          </div>
          <div className="fcdev__row">
            <span className="fcdev__label">
              Cor do tecido
              <output>{params.color === 'original' ? 'original' : params.color}</output>
            </span>
            <span className="fcdev__ctrl fcdev__colors">
              <input type="color" value={pickerValue} aria-label="Cor do tecido" onChange={(e) => onChange({ color: e.target.value })} />
              {FABRIC_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={`fcdev__swatch${c.value === 'original' ? ' fcdev__swatch--original' : ''}`}
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={params.color.toLowerCase() === c.value}
                  style={{
                    background: c.value === 'original' ? 'linear-gradient(135deg, #3d0a14, #8c2433)' : c.value,
                  }}
                  onClick={() => onChange({ color: c.value })}
                />
              ))}
            </span>
          </div>
          {SLIDERS.map((s) => (
            <label key={s.key} className="fcdev__row">
              <span className="fcdev__label">
                {s.label}
                <output>{Number(params[s.key]).toFixed(s.step < 0.01 ? 3 : s.step < 1 ? 2 : 0)}</output>
              </span>
              <span className="fcdev__ctrl">
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={params[s.key]}
                  onChange={(e) =>
                    onChange({
                      [s.key]: Number(e.target.value),
                    } as Partial<FabricCurtainParams>)
                  }
                />
              </span>
            </label>
          ))}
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
            <button type="button" onClick={() => onChange({ ...DEFAULT_FABRIC_PARAMS })}>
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
