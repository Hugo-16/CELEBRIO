import { useId, useRef, useState } from 'react'
import { useT } from '../../i18n'
import { colorFromImage, paletteFromColor } from '../../lib/color'
import type { InviteContent } from '../backend'
import { HexColor } from './TypographyEditor'

type Colors = InviteContent['colors']
const ROLES: (keyof Colors)[] = ['accent', 'soft', 'paper', 'ink']
const FALLBACK: Colors = { accent: '#742428', soft: '#f5e1c1', paper: '#fcf4e8', ink: '#2e2626' }

/** Paleta própria: a partir de uma cor ou de uma foto, e ajuste de cada cor */
export function ColorsEditor({ value, onChange }: { value: Colors; onChange: (v: Colors) => void }) {
  const t = useT()
  const id = useId()
  const file = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [seed, setSeed] = useState('')
  const [err, setErr] = useState(false)
  const custom = ROLES.some((r) => value[r])
  const fromColor = (hex: string) => {
    setSeed(hex)
    const p = hex && paletteFromColor(hex)
    // mantém a cor das letras independente ao trocar a cor do convite
    if (p) onChange({ ...p, ink: value.ink })
  }
  return (
    <div className="ed-colors">
      <div className="wiz__row">
        <HexColor label={t('editor.colors.fromColor')} value={seed} fallback="#742428" onChange={fromColor} />
        <div className="fld">
          <span className="fld__label" id={`${id}-photo`}>
            {t('editor.colors.fromPhoto')}
          </span>
          <button type="button" className="btn btn--small" aria-describedby={`${id}-photo`} disabled={busy} onClick={() => file.current?.click()}>
            {busy ? '…' : t('editor.colors.pickPhoto')}
          </button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            data-testid="palette-photo"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              setBusy(true)
              setErr(false)
              try {
                const hex = await colorFromImage(f)
                const p = hex && paletteFromColor(hex)
                if (p) {
                  setSeed(p.accent)
                  onChange({ ...p, ink: value.ink })
                } else setErr(true)
              } catch {
                setErr(true)
              }
              setBusy(false)
            }}
          />
          <p className="fld__hint">{t('editor.colors.photoHint')}</p>
          {err && <p className="fld__hint fld__hint--err">{t('editor.colors.photoError')}</p>}
        </div>
      </div>
      <div className="ed-colors__grid">
        {ROLES.map((r) => (
          <HexColor key={r} label={t(`editor.colors.roles.${r}`)} value={value[r]} fallback={FALLBACK[r]} onChange={(v) => onChange({ ...value, [r]: v })} />
        ))}
      </div>
      {custom && (
        <button
          type="button"
          className="btn btn--small"
          onClick={() => {
            setSeed('')
            onChange({ paper: '', ink: '', accent: '', soft: '' })
          }}
        >
          {t('editor.colors.reset')}
        </button>
      )}
    </div>
  )
}
