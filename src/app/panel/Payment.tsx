import { useEffect, useState } from 'react'
import { siteConfig } from '../../config/site'
import { formatMoney, useLang, useT } from '../../i18n'
import { backend, isDemo } from '../backend'
import type { PanelCtx } from './PanelLayout'
import { FUNNEL, track } from '../../lib/analytics'
import { Field } from '../ui'
import { formatWhatsapp, normalizeWhatsapp } from '../phone'

/** Conta "Convite publicado" uma vez por convite neste navegador */
function markPublished(id: string) {
  const k = `celebrio:publicado-contado:${id}`
  try {
    if (sessionStorage.getItem(k)) return
    sessionStorage.setItem(k, '1')
  } catch {
    /* segue */
  }
  track(FUNNEL.published)
}

/** Publicar: pagamento único que libera o convite para os convidados */
export function Payment({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite } = ctx
  const [state, setState] = useState<'idle' | 'busy' | 'error' | 'waiting'>('idle')
  const returned = window.location.hash.includes('status=')
  const { lang } = useLang()
  // WhatsApp (opcional) para avisos do pedido e, à parte, o consentimento de novidades
  const [phone, setPhone] = useState('')
  const [optIn, setOptIn] = useState(false)
  const [phoneError, setPhoneError] = useState(false)
  const [savedOptIn, setSavedOptIn] = useState(false)

  useEffect(() => {
    if (invite.paid) return
    let alive = true
    backend.account
      .getContact()
      .then((c) => {
        if (!alive || !c) return
        setPhone(formatWhatsapp(c.whatsapp))
        setOptIn(c.marketingOptIn)
        setSavedOptIn(c.marketingOptIn)
      })
      .catch(() => {
        /* sem os dados salvos o campo só começa vazio */
      })
    return () => {
      alive = false
    }
  }, [invite.id, invite.paid])

  useEffect(() => {
    if (!invite.paid) track(FUNNEL.paymentView)
    else if (returned) markPublished(invite.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invite.id])

  // de volta do Mercado Pago: espera a confirmação chegar pelo webhook
  useEffect(() => {
    if (!returned || invite.paid) return
    setState('waiting')
    let tries = 0
    const id = window.setInterval(async () => {
      tries++
      const fresh = await backend.invites.get(invite.id)
      if (fresh?.paid) {
        markPublished(invite.id)
        ctx.setInvite(fresh)
        window.clearInterval(id)
        setState('idle')
      } else if (tries > 20) {
        window.clearInterval(id)
        setState('idle')
      }
    }, 3000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returned, invite.id])

  /** grava o WhatsApp antes de ir ao checkout; uma falha aqui nunca impede o pagamento */
  const saveContact = async (): Promise<boolean> => {
    const whatsapp = normalizeWhatsapp(phone, lang)
    if (whatsapp === null) {
      setPhoneError(true)
      return false
    }
    setPhoneError(false)
    if (!whatsapp && !optIn && !savedOptIn) return true
    try {
      await backend.account.saveContact({
        whatsapp: whatsapp || null,
        marketingOptIn: Boolean(whatsapp) && optIn,
        consentText: t('payment.whatsapp.optIn'),
      })
    } catch {
      /* segue para o pagamento */
    }
    return true
  }

  const pay = async () => {
    if (!(await saveContact())) return
    setState('busy')
    track(FUNNEL.paymentStart)
    try {
      const r = await backend.payments.startCheckout(invite.id)
      if (r.url) window.location.href = r.url
      else if (r.approved) {
        const fresh = await backend.invites.get(invite.id)
        if (fresh?.paid) markPublished(invite.id)
        if (fresh) ctx.setInvite(fresh)
        setState('idle')
      }
    } catch {
      setState('error')
    }
  }

  const price = formatMoney(siteConfig.pricing.invitePrice, siteConfig.pricing.currency)
  const features = ['languages', 'rsvp', 'gifts', 'photos', 'support'] as const

  if (invite.paid)
    return (
      <div className="pg">
        <h1 className="pnl__h1">{t('payment.doneTitle')}</h1>
        <p className="pg__lead">{t('payment.doneText')}</p>
      </div>
    )

  return (
    <div className="pg pay">
      <h1 className="pnl__h1">{t('payment.title')}</h1>
      <p className="pg__lead">{t('payment.lead')}</p>
      <div className="pay__card">
        <div className="pay__top">
          <div>
            <h2>{t('payment.plan')}</h2>
            <p>{t('payment.planText')}</p>
          </div>
          <div className="pay__price">
            <strong>{price}</strong>
            <span>{t('payment.once')}</span>
          </div>
        </div>
        <ul>
          {features.map((f) => (
            <li key={f}>{t(`payment.features.${f}`)}</li>
          ))}
        </ul>
        <div className="pay__contact">
          <Field
            label={t('payment.whatsapp.label')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t('payment.whatsapp.placeholder')}
            value={phone}
            onChange={(v) => {
              setPhone(v)
              if (phoneError) setPhoneError(false)
            }}
            aria-invalid={phoneError || undefined}
            hint={phoneError ? <span className="fld__hint--err">{t('payment.whatsapp.invalid')}</span> : t('payment.whatsapp.hint')}
          />
          {phone.trim() !== '' && (
            <label className="pay__optin">
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
              <span>{t('payment.whatsapp.optIn')}</span>
            </label>
          )}
        </div>
        <button type="button" className="btn btn--primary" onClick={pay} disabled={state === 'busy' || state === 'waiting'}>
          {state === 'busy' ? t('common.loading') : state === 'waiting' ? t('payment.waiting') : t('payment.cta', { price })}
        </button>
        <p className="pay__secure">{t('payment.secure')}</p>
        {isDemo && <p className="wiz__demo">{t('payment.demo')}</p>}
        {state === 'error' && <p className="wiz__error">{t('common.error')}</p>}
      </div>
      <ul className="pay__promises">
        <li>{t('payment.promise1')}</li>
        <li>{t('payment.promise2')}</li>
        <li>{t('payment.promise3')}</li>
      </ul>
    </div>
  )
}
