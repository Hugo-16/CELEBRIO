import { useEffect, useState } from 'react'
import { siteConfig } from '../../config/site'
import { formatMoney, useT } from '../../i18n'
import { backend, isDemo } from '../backend'
import type { PanelCtx } from './PanelLayout'
import { FUNNEL, track } from '../../lib/analytics'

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

  const pay = async () => {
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
