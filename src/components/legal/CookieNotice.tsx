import { useState } from 'react'
import { useT } from '../../i18n'
import { paths } from '../../lib/router'
import { analyticsAvailable, closeConsentDialog, setConsent, useConsentDialog } from '../../lib/analytics'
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
 * Com análise configurada (VITE_POSTHOG_KEY): pedido de consentimento com
 * "Recusar" e "Aceitar" do mesmo tamanho (LGPD). Nada de análise roda antes
 * do "Aceitar". Sem análise: aviso informativo, só armazenamento essencial.
 */
export function CookieNotice() {
  if (analyticsAvailable) return <ConsentRequest />
  return <InfoNotice />
}

function ConsentRequest() {
  const t = useT()
  const open = useConsentDialog()
  if (!open) return null
  const choose = (c: 'granted' | 'denied') => {
    setConsent(c)
    closeConsentDialog()
  }
  return (
    <div className="cookie-note" role="region" aria-label={t('legal.cookie.label')}>
      <p>
        {t('legal.cookie.consent')} <a href={paths.privacy('cookies')}>{t('legal.cookie.more')}</a>
      </p>
      <div className="cookie-note__actions">
        <button type="button" className="btn btn--small" onClick={() => choose('denied')}>
          {t('legal.cookie.reject')}
        </button>
        <button type="button" className="btn btn--small" onClick={() => choose('granted')}>
          {t('legal.cookie.accept')}
        </button>
      </div>
    </div>
  )
}

function InfoNotice() {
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
