import { useEffect, useState } from 'react'
import { INVITE_TRANSLATION, siteConfig } from '../../config/site'
import { absoluteUrl, paths } from '../../lib/router'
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
  // a tradução automática do convite está desligada: não prometer o que não entregamos
  const features = [INVITE_TRANSLATION ? 'languages' : 'online', 'rsvp', 'gifts', 'photos', 'support'] as const

  if (invite.paid) return <Share ctx={ctx} />

  return (
    <div className="pg pay">
      <h1 className="pnl__h1">{t('payment.title')}</h1>
      <p className="pg__lead">{t('payment.lead')}</p>
      <p>
        <a href={paths.preview(invite.id)} target="_blank" rel="noopener" className="pay__preview">
          {t('payment.preview')}
        </a>
      </p>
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

/**
 * Depois de publicar: o próximo passo é enviar. O jeito mais rápido é o link
 * único (liga o link aberto na hora); os convites com nome ficam em Convidados.
 */
function Share({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite } = ctx
  const [copied, setCopied] = useState(false)
  const link = absoluteUrl(paths.guest(invite.slug))
  const names = invite.content.names.filter(Boolean).join(' & ')
  const wa = `https://wa.me/?text=${encodeURIComponent(t('guests.whatsapp', { names, link }))}`
  // o link único só abre para convidados com o "link aberto" ligado
  const ensureOpen = () => {
    if (!invite.openLink) void ctx.update({ openLink: true }).catch(() => {})
  }

  return (
    <div className="pg share">
      <h1 className="pnl__h1">{t('payment.doneTitle')}</h1>
      <p className="pg__lead">{t('payment.doneText')}</p>
      <div className="pg__grid2">
        <div className="pg__card share__card">
          <h2 className="pg__h2">{t('payment.share.open')}</h2>
          <p>{t('payment.share.openText')}</p>
          <div className="share__actions">
            <a
              href={wa}
              target="_blank"
              rel="noopener"
              className="btn btn--primary"
              onClick={() => {
                ensureOpen()
                track(FUNNEL.shared, { como: 'whatsapp' })
              }}
            >
              {t('payment.share.whatsapp')}
            </a>
            <button
              type="button"
              className="btn"
              onClick={() => {
                ensureOpen()
                track(FUNNEL.shared, { como: 'copiar' })
                void navigator.clipboard?.writeText(link).then(() => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1600)
                })
              }}
            >
              {copied ? t('common.copied') : t('payment.share.copy')}
            </button>
          </div>
        </div>
        <div className="pg__card share__card">
          <h2 className="pg__h2">{t('payment.share.personal')}</h2>
          <p>{t('payment.share.personalText')}</p>
          <div className="share__actions">
            <a href={paths.panel(invite.id, 'convidados')} className="btn">
              {t('payment.share.personalCta')}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
