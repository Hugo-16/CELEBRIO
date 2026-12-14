import { useId, useState } from 'react'
import { useT } from '../../i18n'
import { AGE_PRESETS, ASK_LEVELS, type AgePreset, type AskLevel, type InviteContent } from '../backend'
import { parseAgeBands } from '../rsvpOptions'

/** Nível de uma pergunta extra da confirmação */
export function LevelSelect({ label, value, onChange }: { label: string; value: AskLevel; onChange: (v: AskLevel) => void }) {
  const t = useT()
  const id = useId()
  return (
    <div className="fld ed-level">
      <label className="fld__label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="fld__input" value={value} onChange={(e) => onChange(e.target.value as AskLevel)}>
        {ASK_LEVELS.map((l) => (
          <option key={l} value={l}>
            {t(`editor.rsvp.levels.${l}`)}
          </option>
        ))}
      </select>
    </div>
  )
}

/** Faixas de idade das crianças: conjuntos prontos ou as do casal */
export function AgeBandsEditor({ value, onChange }: { value: InviteContent['kidsAges']; onChange: (v: InviteContent['kidsAges']) => void }) {
  const t = useT()
  const id = useId()
  const [text, setText] = useState(value.custom.join(', '))
  const parsed = parseAgeBands(text)
  const presets = [...(Object.keys(AGE_PRESETS) as (keyof typeof AGE_PRESETS)[]), 'custom'] as AgePreset[]
  return (
    <div className="fld">
      <label className="fld__label" htmlFor={id}>
        {t('editor.kidsAges.label')}
      </label>
      <select id={id} className="fld__input" value={value.preset} onChange={(e) => onChange({ ...value, preset: e.target.value as AgePreset })}>
        {presets.map((p) => (
          <option key={p} value={p}>
            {p === 'custom' ? t('editor.kidsAges.custom') : `${t(`editor.kidsAges.presets.${p}`)} (${AGE_PRESETS[p].join(', ')})`}
          </option>
        ))}
      </select>
      {value.preset === 'custom' && (
        <>
          <input
            className="fld__input"
            aria-label={t('editor.kidsAges.customLabel')}
            placeholder="0-3, 4-10, 11-17"
            value={text}
            aria-invalid={Boolean(text.trim()) && !parsed}
            onChange={(e) => {
              setText(e.target.value)
              const ok = parseAgeBands(e.target.value)
              if (ok) onChange({ ...value, custom: ok })
            }}
          />
          {text.trim() && !parsed && <p className="fld__hint fld__hint--err">{t('editor.kidsAges.invalid')}</p>}
        </>
      )}
      <p className="fld__hint">{t('editor.kidsAges.hint')}</p>
    </div>
  )
}
