import { useCallback, useEffect, useId, useState } from 'react'
import { ColorPicker } from './ColorPicker'
import { useOutside } from '../../hooks/useOutside'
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
  const font = findFont(style.font)
  // mostra cada fonte com a própria letra: baixa todas quando o editor aparece
  useEffect(() => {
    FONTS.forEach((f) => void loadFont(f.id))
  }, [])
  const pick = (font: string) => onChange({ ...style, font })
  return (
    <fieldset className="ed-type__role" data-role={role}>
      <legend className="ed-sub">{t(`editor.typography.roles.${role}`)}</legend>
      <p className={`ed-type__sample ed-type__sample--${role}`} style={{ fontFamily: font?.stack, color: style.color || undefined }} aria-hidden="true">
        {sample}
      </p>
      <div className="fld">
        <span className="fld__label">{t('editor.typography.font')}</span>
        <div className="ed-fonts" role="radiogroup" aria-label={t('editor.typography.font')}>
          <button type="button" role="radio" aria-checked={!font} className={`ed-font ${!font ? 'is-on' : ''}`} onClick={() => pick('')}>
            <span className="ed-font__aa" aria-hidden="true">Aa</span>
            <span className="ed-font__name">{t('editor.typography.default')}</span>
          </button>
          {FONT_KINDS.map((k) => (
            <div key={k} className="ed-fonts__group" role="presentation">
              <span className="ed-fonts__kind" aria-hidden="true">
                {t(`editor.typography.kinds.${k}`)}
              </span>
              {FONTS.filter((f) => f.kind === k).map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={style.font === f.id} className={`ed-font ${style.font === f.id ? 'is-on' : ''}`} onClick={() => pick(f.id)}>
                  <span className="ed-font__aa" style={{ fontFamily: f.stack }} aria-hidden="true">
                    {k === 'script' ? 'Ana & Pedro' : 'Aa Bb'}
                  </span>
                  <span className="ed-font__name">{f.name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <HexColor label={t('editor.typography.color')} value={style.color} fallback={PICKER_FALLBACK[role]} onChange={(color) => onChange({ ...style, color })} />
    </fieldset>
  )
}

/**
 * Campo de cor: amostra que abre o seletor completo (espectro, HEX, RGB e
 * cores prontas) + texto HEX conferido por expressão regular.
 */
export function HexColor({ label, value, fallback, onChange }: { label: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const t = useT()
  const id = useId()
  const [text, setText] = useState(value)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const box = useOutside(open, close)
  // a cor mudou por fora (seletor, "usar a do modelo"): o texto acompanha
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    setText(value)
  }
  const typed = text.trim()
  const invalid = typed !== '' && !HEX_COLOR.test(typed)
  const full = (v: string) => (v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v).toLowerCase()
  const shown = value ? full(value) : fallback
  return (
    <div className="fld ed-color" ref={box}>
      <label className="fld__label" htmlFor={id}>
        {label}
      </label>
      <div className="ed-hex">
        <button
          type="button"
          className={`ed-hex__swatch ${value ? '' : 'is-default'}`}
          style={{ background: shown }}
          aria-label={t('editor.typography.pick')}
          aria-expanded={open}
          aria-controls={`${id}-picker`}
          onClick={() => setOpen((o) => !o)}
        />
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
      {open && (
        <div className="ed-color__pop" id={`${id}-picker`}>
          <ColorPicker value={shown} onChange={onChange} onDone={close} />
        </div>
      )}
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
