import { useEffect, useId, useState } from 'react'
import { FONT_KINDS, FONTS, HEX_COLOR, findFont, loadFont } from '../../content/fonts'
import { useT } from '../../i18n'
import { TEXT_ROLES, type InviteContent, type TextRole, type TextStyle } from '../backend'

/** cor que o seletor mostra quando o casal ainda não escolheu (aproxima a do modelo) */
const PICKER_FALLBACK: Record<TextRole, string> = { names: '#742428', titles: '#742428', body: '#2e2626' }

/** Fonte e cor (HEX) de cada tipo de texto do convite */
export function TypographyEditor({ value, names, onChange }: { value: InviteContent['typography']; names: string[]; onChange: (v: InviteContent['typography']) => void }) {
  const t = useT()
  const sample: Record<TextRole, string> = {
    names: names.filter(Boolean).join(' & ') || 'Ana & Pedro',
    titles: t('editor.typography.sampleTitle'),
    body: t('editor.typography.sampleBody'),
  }
  return (
    <div className="ed-type">
      <p className="fld__hint">{t('editor.typography.intro')}</p>
      {TEXT_ROLES.map((role) => (
        <RoleEditor key={role} role={role} style={value[role]} sample={sample[role]} onChange={(s) => onChange({ ...value, [role]: s })} />
      ))}
    </div>
  )
}

function RoleEditor({ role, style, sample, onChange }: { role: TextRole; style: TextStyle; sample: string; onChange: (s: TextStyle) => void }) {
  const t = useT()
  const id = useId()
  const font = findFont(style.font)
  useEffect(() => {
    void loadFont(style.font)
  }, [style.font])
  return (
    <fieldset className="ed-type__role" data-role={role}>
      <legend className="ed-sub">{t(`editor.typography.roles.${role}`)}</legend>
      <p className={`ed-type__sample ed-type__sample--${role}`} style={{ fontFamily: font?.stack, color: style.color || undefined }} aria-hidden="true">
        {sample}
      </p>
      <div className="wiz__row">
        <div className="fld">
          <label className="fld__label" htmlFor={`${id}-font`}>
            {t('editor.typography.font')}
          </label>
          <select id={`${id}-font`} className="fld__input" value={font ? style.font : ''} onChange={(e) => onChange({ ...style, font: e.target.value })}>
            <option value="">{t('editor.typography.default')}</option>
            {FONT_KINDS.map((k) => (
              <optgroup key={k} label={t(`editor.typography.kinds.${k}`)}>
                {FONTS.filter((f) => f.kind === k).map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <HexColor label={t('editor.typography.color')} value={style.color} fallback={PICKER_FALLBACK[role]} onChange={(color) => onChange({ ...style, color })} />
      </div>
    </fieldset>
  )
}

/** Campo de cor: seletor nativo + texto HEX conferido por expressão regular */
export function HexColor({ label, value, fallback, onChange }: { label: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const t = useT()
  const id = useId()
  const [text, setText] = useState(value)
  // a cor mudou por fora (seletor, "usar a do modelo"): o texto acompanha
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    setText(value)
  }
  const typed = text.trim()
  const invalid = typed !== '' && !HEX_COLOR.test(typed)
  const full = (v: string) => (v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v).toLowerCase()
  return (
    <div className="fld">
      <label className="fld__label" htmlFor={id}>
        {label}
      </label>
      <div className="ed-hex">
        <input type="color" value={value ? full(value) : fallback} onChange={(e) => onChange(e.target.value.toLowerCase())} aria-label={t('editor.typography.pick')} />
        <input
          id={id}
          className="fld__input"
          value={text}
          placeholder={t('editor.typography.default')}
          maxLength={7}
          spellCheck={false}
          autoCapitalize="off"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-err` : undefined}
          onChange={(e) => {
            let v = e.target.value.trim()
            if (v && !v.startsWith('#')) v = `#${v}`
            setText(v)
            if (v === '') onChange('')
            else if (HEX_COLOR.test(v)) onChange(v.toLowerCase())
          }}
        />
      </div>
      {invalid && (
        <p id={`${id}-err`} className="fld__hint fld__hint--err" role="alert">
          {t('editor.typography.invalid')}
        </p>
      )}
      {value && (
        <button type="button" className="ed-hex__reset" onClick={() => onChange('')}>
          {t('editor.typography.useDefault')}
        </button>
      )}
    </div>
  )
}
