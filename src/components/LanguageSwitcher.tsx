import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { LANGS, useLang, useT, type Lang } from '../i18n'
import { FLAGS } from './flags'
import './LanguageSwitcher.css'

type Props = {
  /** limita as opções (ex.: idiomas escolhidos para um convite) */
  only?: readonly Lang[]
  value?: Lang
  onChange?: (lang: Lang) => void
  className?: string
  /** no botão: só a sigla (true) ou o nome inteiro (false) */
  compact?: boolean
  /** para onde a lista abre */
  align?: 'start' | 'end'
  /** abre para cima (ex.: no rodapé do menu do celular) */
  up?: boolean
}

export function Flag({ lang, className = '' }: { lang: Lang; className?: string }) {
  return <img src={FLAGS[lang]} alt="" aria-hidden="true" className={`flag ${className}`} width="20" height="20" />
}

/** Seletor de idioma com bandeiras. Sem `value`/`onChange`, troca o idioma da interface. */
export function LanguageSwitcher({ only, value, onChange, className = '', compact = true, align = 'end', up = false }: Props) {
  const { lang, setLang } = useLang()
  const t = useT()
  const current = value ?? lang
  const options = LANGS.filter((l) => !only || only.includes(l.code))
  const info = LANGS.find((l) => l.code === current) ?? options[0]
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const pick = (l: Lang) => {
    ;(onChange ?? setLang)(l)
    setOpen(false)
    root.current?.querySelector<HTMLElement>('.langsw__btn')?.focus()
  }

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      if (e.key === 'Escape') root.current?.querySelector<HTMLElement>('.langsw__btn')?.focus()
    }
  }

  if (!info) return null
  return (
    <div ref={root} className={`langsw ${open ? 'is-open' : ''} ${className}`}>
      <button
        type="button"
        className="langsw__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${t('common.language')}: ${info.label}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <Flag lang={info.code} />
        <span className="langsw__code">{compact ? info.short : info.label}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true" className="langsw__chev">
          <path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul ref={list} id={id} role="listbox" aria-label={t('common.language')} className={`langsw__list langsw__list--${align} ${up ? 'langsw__list--up' : ''}`} onKeyDown={onListKey}>
          {options.map((l) => (
            <li
              key={l.code}
              role="option"
              tabIndex={-1}
              aria-selected={l.code === current}
              className="langsw__opt"
              onClick={() => pick(l.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  pick(l.code)
                }
              }}
            >
              <Flag lang={l.code} />
              <span className="langsw__label">{l.label}</span>
              <span className="langsw__short">{l.short}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
