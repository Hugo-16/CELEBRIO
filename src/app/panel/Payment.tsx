import { useEffect, useState, type ReactNode } from 'react'
import { INVITE_TRANSLATION, siteConfig } from '../../config/site'
import { absoluteUrl, paths } from '../../lib/router'
import { formatMoney, useLang, useT } from '../../i18n'
import { formatPhotosPrice } from '../../lib/price'
import { backend, isDemo, type Invite } from '../backend'
import { amountDue, owesPhotos, withPhotosEnabled } from '../rsvpAddon'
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
  // adicional de fotos dos convidados: vale o que está marcado aqui
  const [photos, setPhotos] = useState(Boolean(invite.content.photos.enabled))
  // voltou do pagamento só do adicional de fotos (o convite já estava publicado)
  const returnedPhotos = returned && window.location.hash.includes('item=fotos')
  const settled = (i: Invite) => i.paid && (!returnedPhotos || Boolean(i.photosPaid))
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
    if (!returned || settled(invite)) return
    setState('waiting')
    let tries = 0
    const id = window.setInterval(async () => {
      tries++
      const fresh = await backend.invites.get(invite.id)
      if (fresh && settled(fresh)) {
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
    if (!invite.paid && !(await saveContact())) return
    setState('busy')
    const want = invite.paid || photos
    if (!invite.paid) track(FUNNEL.paymentStart, { comFotos: want && !invite.photosPaid })
    try {
      // o convite precisa estar com a mesma escolha que vai ser cobrada
      if (Boolean(invite.content.photos.enabled) !== want) await ctx.update({ content: withPhotosEnabled(invite.content, want) })
      const r = await backend.payments.startCheckout(invite.id, { photos: want && !invite.photosPaid })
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

  const money = (v: number) => formatMoney(v, siteConfig.pricing.currency)
  const price = money(amountDue(invite, false))
  const total = money(amountDue(invite, photos))
  const photosPrice = formatPhotosPrice()
  // a tradução automática do convite está desligada: não prometer o que não entregamos
  const features = [INVITE_TRANSLATION ? 'languages' : 'online', 'gifts', 'guests', 'support'] as const

  const hasPhotosAddon = siteConfig.pricing.photosPrice > 0

  if (invite.paid) {
    const addon = hasPhotosAddon && !invite.photosPaid && (
      <div className="pay__card pay__card--addon">
        <div className="pay__top">
          <div>
            <h2>{t('invite.photos.title')}</h2>
            <p>{t('editor.photos.enableHint', { price: photosPrice })}</p>
          </div>
          <div className="pay__price">
            <strong>{photosPrice}</strong>
            <span>{t('payment.once')}</span>
          </div>
        </div>
        <button type="button" className="btn btn--primary" onClick={pay} disabled={state === 'busy' || state === 'waiting'}>
          {state === 'busy' ? t('common.loading') : state === 'waiting' ? t('payment.waiting') : t('rsvpAddon.cta', { price: photosPrice })}
        </button>
        <p className="pay__secure">{t('payment.secure')}</p>
        {isDemo && <p className="wiz__demo">{t('payment.demo')}</p>}
        {state === 'error' && <p className="wiz__error">{t('common.error')}</p>}
      </div>
    )
    return <Share ctx={ctx} addon={addon} />
  }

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
        {hasPhotosAddon && !invite.photosPaid && (
          <label className={`pay__addon ${photos ? 'is-on' : ''}`}>
            <input
              type="checkbox"
              checked={photos}
              onChange={(e) => {
                setPhotos(e.target.checked)
                track(FUNNEL.photosToggle, { ativo: e.target.checked })
                void ctx.update({ content: withPhotosEnabled(invite.content, e.target.checked) }).catch(() => {})
              }}
            />
            <span>
              <strong>{t('invite.photos.title')}</strong>
              <small>{t('editor.photos.enableHint', { price: photosPrice })}</small>
            </span>
            <span className="pay__addon-price">+ {photosPrice}</span>
          </label>
        )}
        <p className="pay__total" aria-live="polite">
          <span>{t('rsvpAddon.total')}</span> <strong>{total}</strong>
        </p>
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
          {state === 'busy' ? t('common.loading') : state === 'waiting' ? t('payment.waiting') : t('payment.cta', { price: total })}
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
function Share({ ctx, addon }: { ctx: PanelCtx; addon: ReactNode }) {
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
      {/* quem já escolheu o adicional de fotos e ainda não pagou vê o adicional primeiro */}
      {owesPhotos(invite) && addon}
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
      {!owesPhotos(invite) && addon}
    </div>
  )
}
