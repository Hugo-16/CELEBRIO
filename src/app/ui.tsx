import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { PhoneFrame } from '../components/PhoneFrame'
import { DateInput, TimeInput } from './pickers'
import { ColorPicker } from './panel/ColorPicker'
import './app.css'

/** Peças de formulário compartilhadas pelo assistente e pelo painel */

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label: string
  hint?: ReactNode
  value: string
  onChange: (v: string) => void
}

export function Field({ label, hint, value, onChange, className = '', ...rest }: FieldProps) {
  const id = useId()
  return (
    <div className={`fld ${className}`}>
      <label htmlFor={id} className="fld__label">
        {label}
        {rest.required && <span aria-hidden="true"> *</span>}
      </label>
      {rest.type === 'date' || rest.type === 'time' ? (
        // calendário e horário com o visual do site (os nativos do navegador não aceitam estilo)
        (() => {
          const { type, min, max, ...other } = rest
          const Picker = type === 'date' ? DateInput : TimeInput
          return <Picker id={id} value={value} onChange={onChange} min={min as string | undefined} max={max as string | undefined} {...other} />
        })()
      ) : (
        <input id={id} className="fld__input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
      {hint && <p className="fld__hint">{hint}</p>}
    </div>
  )
}

type AreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
  label: string
  hint?: ReactNode
  value: string
  onChange: (v: string) => void
}

export function Area({ label, hint, value, onChange, className = '', ...rest }: AreaProps) {
  const id = useId()
  return (
    <div className={`fld ${className}`}>
      <label htmlFor={id} className="fld__label">
        {label}
      </label>
      <textarea id={id} className="fld__input fld__area" value={value} onChange={(e) => onChange(e.target.value)} rows={3} {...rest} />
      {hint && <p className="fld__hint">{hint}</p>}
    </div>
  )
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="tgl">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="tgl__track" aria-hidden="true" />
      <span>
        <span className="tgl__label">{label}</span>
        {hint && <span className="fld__hint">{hint}</span>}
      </span>
    </label>
  )
}

/** Escolha única em "cartões" (formato do evento, envelope etc.) */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 3,
}: {
  label: string
  value: T
  options: { value: T; label: string; hint?: string; disabled?: boolean; swatch?: string }[]
  onChange: (v: T) => void
  columns?: number
}) {
  return (
    <fieldset className="chc" style={{ '--cols': columns } as React.CSSProperties}>
      <legend className="fld__label">{label}</legend>
      <div className="chc__grid">
        {options.map((o) => (
          <label key={o.value} className={`chc__opt ${value === o.value ? 'is-on' : ''} ${o.disabled ? 'is-off' : ''}`}>
            <input type="radio" checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
            {o.swatch && <span className="chc__swatch" style={{ background: o.swatch }} aria-hidden="true" />}
            <span className="chc__title">{o.label}</span>
            {o.hint && <span className="chc__hint">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Várias escolhas em "pílulas" */
export function Chips<T extends string>({
  label,
  values,
  options,
  onChange,
  hint,
}: {
  label: string
  values: T[]
  options: { value: T; label: string; locked?: boolean; icon?: ReactNode }[]
  onChange: (v: T[]) => void
  hint?: ReactNode
}) {
  return (
    <fieldset className="chips">
      <legend className="fld__label">{label}</legend>
      <div className="chips__row">
        {options.map((o) => {
          const on = values.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              className={`chip ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              disabled={o.locked}
              onClick={() => onChange(on ? values.filter((v) => v !== o.value) : [...values, o.value])}
            >
              {o.icon ?? (on ? '✓ ' : '+ ')}
              {o.label}
              {o.icon && on && <span className="chip__check">✓</span>}
            </button>
          )
        })}
      </div>
      {hint && <p className="fld__hint">{hint}</p>}
    </fieldset>
  )
}

/** Seção sanfonada do editor */
export function Panel({ title, children, defaultOpen = false, id, onToggle }: { title: string; children: ReactNode; defaultOpen?: boolean; id?: string; onToggle?: (open: boolean) => void }) {
  const [open, setOpen] = useState(defaultOpen)
  const cid = useId()
  return (
    <section className={`acc ${open ? 'is-open' : ''}`} id={id}>
      <h3 className="acc__head">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={cid}
          onClick={() => {
            setOpen(!open)
            onToggle?.(!open)
          }}
        >
          {title}
          <span aria-hidden="true" className="acc__icon" />
        </button>
      </h3>
      <div id={cid} className="acc__body" hidden={!open}>
        {children}
      </div>
    </section>
  )
}

/** Celular com a prévia ao vivo */
export function LivePhone({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="livephone">
      <PhoneFrame className="livephone__frame">{children}</PhoneFrame>
      {footer}
    </div>
  )
}

const DRESS_PRESETS = [
  { label: 'Oliva', hex: '#6e7b5b' },
  { label: 'Terracota', hex: '#b5674b' },
  { label: 'Champanhe', hex: '#d8c3a5' },
  { label: 'Azul marinho', hex: '#223354' },
  { label: 'Rosa seco', hex: '#c89598' },
  { label: 'Lavanda', hex: '#a991c6' },
  { label: 'Dourado', hex: '#b69553' },
  { label: 'Marsala', hex: '#742428' },
]

export function ColorList({ label, colors, onChange, hint, max = 7 }: { label: string; colors: string[]; onChange: (c: string[]) => void; hint?: string; max?: number }) {
  const [editing, setEditing] = useState<number | null>(null)
  const active = editing !== null && editing < colors.length ? editing : null
  return (
    <div className="fld">
      <span className="fld__label">{label}</span>
      <div className="colors">
        {colors.map((c, i) => (
          <span key={i} className={`colors__item ${active === i ? 'is-on' : ''}`}>
            <button
              type="button"
              className="colors__dot"
              style={{ background: c }}
              aria-label={`${label} ${i + 1}`}
              aria-expanded={active === i}
              onClick={() => setEditing(active === i ? null : i)}
            />
            <button
              type="button"
              onClick={() => {
                onChange(colors.filter((_, j) => j !== i))
                if (active === i) setEditing(null)
              }}
              aria-label="×"
            >
              ×
            </button>
          </span>
        ))}
        {colors.length < max && (
          <button
            type="button"
            className="chip"
            onClick={() => {
              const next = [...colors, '#b69553']
              onChange(next)
              setEditing(next.length - 1)
            }}
          >
            + Cor livre
          </button>
        )}
      </div>
      {colors.length < max && (
        <div className="chips__row" style={{ marginTop: '0.4rem' }}>
          {DRESS_PRESETS.filter((p) => !colors.includes(p.hex)).map((p) => (
            <button key={p.hex} type="button" className="chip" onClick={() => onChange([...colors, p.hex])}>
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: p.hex, marginRight: 6, verticalAlign: 'middle' }} aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>
      )}
      {active !== null && (
        <div className="ed-color__pop">
          <ColorPicker value={colors[active]} onChange={(hex) => onChange(colors.map((x, j) => (j === active ? hex : x)))} onDone={() => setEditing(null)} />
        </div>
      )}
      {hint && <p className="fld__hint">{hint}</p>}
    </div>
  )
}
