import { useState } from 'react'
import { useT } from '../../i18n'
import { paths } from '../../lib/router'
import './Legal.css'

const KEY = 'celebrio:aviso-cookies'

function seen() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return true // sem armazenamento: não há o que avisar
  }
}

/**
 * Aviso informativo: o site só usa armazenamento essencial (sessão, idioma,
 * rascunho), que não depende de consentimento. Se um dia entrar análise ou
 * publicidade, troque por um pedido de consentimento com opção de recusar.
 */
export function CookieNotice() {
  const t = useT()
  const [open, setOpen] = useState(() => !seen())
  if (!open) return null
  const close = () => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* ignora */
    }
    setOpen(false)
  }
  return (
    <div className="cookie-note" role="region" aria-label={t('legal.cookie.label')}>
      <p>
        {t('legal.cookie.text')} <a href={paths.privacy('cookies')}>{t('legal.cookie.more')}</a>
      </p>
      <button type="button" className="btn btn--small" onClick={close}>
        {t('legal.cookie.ok')}
      </button>
    </div>
  )
}
