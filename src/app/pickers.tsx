import { useEffect, useLayoutEffect, useMemo, useRef, useState, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLang, useT, type Lang } from '../i18n'
import './pickers.css'

/**
 * Data e horário com a cara da Celebrio. O calendário e o relógio nativos do
 * navegador não aceitam estilo, então aqui o campo é de texto (dá para digitar)
 * e o botão ao lado abre um calendário/lista de horários próprios.
 * O valor guardado continua igual ao dos campos nativos: "AAAA-MM-DD" e "HH:MM".
 */

type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'value' | 'min' | 'max'> & {
  value: string
  onChange: (v: string) => void
  min?: string
  max?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/

/** ordem dos campos da data no idioma (dia/mês/ano, mês/dia/ano...) */
function dateOrder(lang: Lang): ('day' | 'month' | 'year')[] {
  return new Intl.DateTimeFormat(lang, { day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(new Date(2001, 10, 22))
    .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
    .map((p) => p.type as 'day' | 'month' | 'year')
}

function showDate(v: string, lang: Lang) {
  const m = ISO_RE.exec(v)
  if (!m) return v
  return new Intl.DateTimeFormat(lang, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(+m[1], +m[2] - 1, +m[3]))
}

/** aceita "AAAA-MM-DD" ou a data digitada no formato do idioma (23/10/2027) */
function parseDate(text: string, lang: Lang): string | null {
  const t = text.trim()
  if (ISO_RE.test(t)) return validDate(t)
  const nums = t.split(/[^\d]+/).filter(Boolean)
  if (nums.length !== 3) return null
  const parts: Record<string, number> = {}
  dateOrder(lang).forEach((k, i) => (parts[k] = Number(nums[i])))
  if (String(nums[dateOrder(lang).indexOf('year')]).length !== 4) return null
  return validDate(iso(parts.year, parts.month - 1, parts.day))
}

function validDate(v: string) {
  const m = ISO_RE.exec(v)
  if (!m) return null
  const d = new Date(+m[1], +m[2] - 1, +m[3])
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? v : null
}

/** aceita "16:30", "16h30", "16h", "1630" */
function parseTime(text: string): string | null {
  const t = text.trim().toLowerCase()
  const m = /^(\d{1,2})\s*(?:[:h.]\s*(\d{2})?)?$/.exec(t) ?? /^(\d{2})(\d{2})$/.exec(t)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2] ?? 0)
  return h < 24 && min < 60 ? `${pad(h)}:${pad(min)}` : null
}

/** cor de destaque: a do convite (dentro do convite) ou o vinho do site */
function accentOf(el: HTMLElement | null) {
  return el ? getComputedStyle(el).getPropertyValue('--iv-accent').trim() : ''
}

/** popover preso ao campo, por cima de tudo (as sanfonas cortariam o conteúdo) */
function usePopover(anchor: React.RefObject<HTMLElement | null>, open: boolean) {
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean; accent: string } | null>(null)
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = anchor.current?.getBoundingClientRect()
      if (!r) return
      const up = window.innerHeight - r.bottom < 360 && r.top > 360
      setPos({ left: Math.min(Math.max(8, r.left), window.innerWidth - 316), top: up ? r.top - 6 : r.bottom + 6, up, accent: accentOf(anchor.current) })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [anchor, open])
  return pos
}

/** fecha ao tocar fora (fora do campo e do popover) ou com Esc */
function useDismiss(open: boolean, close: () => void, refs: React.RefObject<HTMLElement | null>[]) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !refs.some((r) => r.current?.contains(e.target as Node)) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close, refs])
}

function useTyped(value: string, show: (v: string) => string) {
  const [text, setText] = useState<string | null>(null) // null = mostra o valor salvo
  return { text: text ?? show(value), setText, typing: text !== null }
}

export function DateInput({ value, onChange, min, max, className = '', readOnly, disabled, ...rest }: BaseProps) {
  const t = useT()
  const { lang } = useLang()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const { text, setText } = useTyped(value, (v) => showDate(v, lang))
  const pos = usePopover(wrap, open)
  const close = useMemo(() => () => setOpen(false), [])
  const refs = useMemo(() => [wrap, pop], [])
  useDismiss(open, close, refs)

  const sel = ISO_RE.exec(value)
  const today = new Date()
  const [view, setView] = useState(() => ({ y: sel ? +sel[1] : today.getFullYear(), m: sel ? +sel[2] - 1 : today.getMonth() }))
  const [focusDay, setFocusDay] = useState<number | null>(null)
  const toggle = () => {
    if (!open) {
      const s = ISO_RE.exec(value)
      if (s) setView({ y: +s[1], m: +s[2] - 1 })
      setFocusDay(s ? +s[3] : null)
    }
    setOpen(!open)
  }
  // ao abrir, o foco vai para o dia escolhido (ou hoje), para dar para usar o teclado
  useEffect(() => {
    if (open) requestAnimationFrame(() => pop.current?.querySelector<HTMLButtonElement>('.pk-day.is-sel, .pk-day.is-today, .pk-day:not(:disabled)')?.focus())
  }, [open])

  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(lang, { month: 'long' }).format(new Date(2000, i, 1))), [lang])
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'narrow' }).format(new Date(2023, 0, 1 + i))), [lang]) // domingo primeiro
  const first = new Date(view.y, view.m, 1).getDay()
  const days = new Date(view.y, view.m + 1, 0).getDate()
  const out = (v: string) => (min && v < min) || (max && v > max)
  const move = (delta: number) => setView(({ y, m }) => ({ y: m + delta < 0 ? y - 1 : m + delta > 11 ? y + 1 : y, m: (m + delta + 12) % 12 }))
  const pick = (v: string) => {
    onChange(v)
    setText(null)
    setOpen(false)
  }

  const onDayKey = (e: ReactKeyboardEvent<HTMLButtonElement>, d: number) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = new Date(view.y, view.m, d + step)
    setView({ y: next.getFullYear(), m: next.getMonth() })
    setFocusDay(next.getDate())
    requestAnimationFrame(() => pop.current?.querySelector<HTMLButtonElement>(`[data-day="${next.getDate()}"]`)?.focus())
  }

  return (
    <div className={`pk ${className}`} ref={wrap}>
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={t('common.pick.datePh')}
        className="fld__input pk__input"
        value={text}
        readOnly={readOnly}
        disabled={disabled}
        onChange={(e) => {
          setText(e.target.value)
          const v = parseDate(e.target.value, lang)
          if (v) onChange(v)
          else if (!e.target.value.trim()) onChange('')
        }}
        onBlur={() => setText(null)}
        onKeyDown={(e) => e.key === 'ArrowDown' && e.altKey && !open && toggle()}
      />
      {!readOnly && !disabled && (
        <button type="button" className="pk__btn" aria-label={t('common.pick.openDate')} aria-expanded={open} onClick={toggle}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
            <path d="M3 8.5h14M7 2.8v3.4M13 2.8v3.4" />
          </svg>
        </button>
      )}
      {open &&
        pos &&
        createPortal(
          <div
            ref={pop}
            className={`pk-pop ${pos.up ? 'is-up' : ''}`}
            style={{ left: pos.left, top: pos.top, ...(pos.accent ? { '--pk-accent': pos.accent } : {}) } as React.CSSProperties}
            role="dialog"
            aria-label={t('common.pick.openDate')}
          >
            <div className="pk-head">
              <button type="button" className="pk-nav" aria-label={t('common.pick.prev')} onClick={() => move(-1)}>
                ‹
              </button>
              <span className="pk-title" aria-live="polite">
                {months[view.m]} {view.y}
              </span>
              <button type="button" className="pk-nav" aria-label={t('common.pick.next')} onClick={() => move(1)}>
                ›
              </button>
            </div>
            <div className="pk-grid" role="grid">
              {weekdays.map((w, i) => (
                <span key={i} className="pk-wd" aria-hidden="true">
                  {w}
                </span>
              ))}
              {Array.from({ length: first }, (_, i) => (
                <span key={`e${i}`} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const d = i + 1
                const v = iso(view.y, view.m, d)
                const isToday = v === iso(today.getFullYear(), today.getMonth(), today.getDate())
                return (
                  <button
                    key={d}
                    type="button"
                    data-day={d}
                    className={`pk-day ${v === value ? 'is-sel' : ''} ${isToday ? 'is-today' : ''}`}
                    aria-pressed={v === value}
                    aria-label={new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(view.y, view.m, d))}
                    tabIndex={d === (focusDay ?? (sel && +sel[1] === view.y && +sel[2] - 1 === view.m ? +sel[3] : 1)) ? 0 : -1}
                    disabled={Boolean(out(v))}
                    onKeyDown={(e) => onDayKey(e, d)}
                    onClick={() => pick(v)}
                  >
                    {d}
                  </button>
                )
              })}
            </div>
            <div className="pk-foot">
              <button type="button" onClick={() => pick('')}>
                {t('common.pick.clear')}
              </button>
              <button
                type="button"
                onClick={() => pick(iso(today.getFullYear(), today.getMonth(), today.getDate()))}
                disabled={Boolean(out(iso(today.getFullYear(), today.getMonth(), today.getDate())))}
              >
                {t('common.pick.today')}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

const HOURS = Array.from({ length: 24 }, (_, h) => pad(h))
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5))

export function TimeInput({ value, onChange, className = '', readOnly, disabled, ...rest }: BaseProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const { text, setText } = useTyped(value, (v) => v)
  const pos = usePopover(wrap, open)
  const close = useMemo(() => () => setOpen(false), [])
  const refs = useMemo(() => [wrap, pop], [])
  useDismiss(open, close, refs)
  const cur = parseTime(value)
  const [h, m] = cur ? cur.split(':') : ['', '']

  // ao abrir, a hora e os minutos escolhidos aparecem no meio da lista
  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => pop.current?.querySelectorAll<HTMLElement>('.pk-opt.is-sel').forEach((el) => el.parentElement?.scrollTo({ top: el.offsetTop - 70 })))
  }, [open])

  const set = (hh: string, mm: string) => {
    onChange(`${hh}:${mm}`)
    setText(null)
  }

  return (
    <div className={`pk ${className}`} ref={wrap}>
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="--:--"
        className="fld__input pk__input"
        value={text}
        readOnly={readOnly}
        disabled={disabled}
        onChange={(e) => {
          setText(e.target.value)
          const v = parseTime(e.target.value)
          if (v) onChange(v)
          else if (!e.target.value.trim()) onChange('')
        }}
        onBlur={() => setText(null)}
      />
      {!readOnly && !disabled && (
        <button type="button" className="pk__btn" aria-label={t('common.pick.openTime')} aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="7" />
            <path d="M10 6v4.2l2.8 1.8" />
          </svg>
        </button>
      )}
      {open &&
        pos &&
        createPortal(
          <div
            ref={pop}
            className={`pk-pop pk-pop--time ${pos.up ? 'is-up' : ''}`}
            style={{ left: pos.left, top: pos.top, ...(pos.accent ? { '--pk-accent': pos.accent } : {}) } as React.CSSProperties}
            role="dialog"
            aria-label={t('common.pick.openTime')}
          >
            <div className="pk-cols">
              <div className="pk-col" role="listbox" aria-label={t('common.pick.hours')}>
                {HOURS.map((x) => (
                  <button key={x} type="button" role="option" aria-selected={x === h} className={`pk-opt ${x === h ? 'is-sel' : ''}`} onClick={() => set(x, m || '00')}>
                    {x}
                  </button>
                ))}
              </div>
              <div className="pk-col" role="listbox" aria-label={t('common.pick.minutes')}>
                {MINUTES.map((x) => (
                  <button
                    key={x}
                    type="button"
                    role="option"
                    aria-selected={x === m}
                    className={`pk-opt ${x === m ? 'is-sel' : ''}`}
                    onClick={() => {
                      set(h || '12', x)
                      setOpen(false)
                    }}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </div>
            <div className="pk-foot">
              <button
                type="button"
                onClick={() => {
                  onChange('')
                  setText(null)
                  setOpen(false)
                }}
              >
                {t('common.pick.clear')}
              </button>
              <button type="button" className="pk-ok" onClick={() => setOpen(false)}>
                OK
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
