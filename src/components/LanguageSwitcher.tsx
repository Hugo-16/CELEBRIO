import { LANGS, useLang, useT, type Lang } from '../i18n'
import './LanguageSwitcher.css'

type Props = {
  /** limita as opções (ex.: idiomas escolhidos para um convite) */
  only?: readonly Lang[]
  value?: Lang
  onChange?: (lang: Lang) => void
  className?: string
  compact?: boolean
}

/** Seletor de idioma. Sem `value`/`onChange`, troca o idioma da interface. */
export function LanguageSwitcher({ only, value, onChange, className = '', compact = true }: Props) {
  const { lang, setLang } = useLang()
  const t = useT()
  const current = value ?? lang
  const options = LANGS.filter((l) => !only || only.includes(l.code))
  return (
    <label className={`langsw ${className}`}>
      <span className="visually-hidden">{t('common.language')}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="langsw__icon">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <select
        value={current}
        onChange={(e) => (onChange ?? setLang)(e.target.value as Lang)}
        aria-label={t('common.language')}
      >
        {options.map((l) => (
          <option key={l.code} value={l.code}>
            {compact ? l.short : l.label}
          </option>
        ))}
      </select>
    </label>
  )
}
