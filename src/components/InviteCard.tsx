import type { CSSProperties } from 'react'
import { sampleIn, templateTitle, themes, type InviteTemplate } from '../content/templates'
import { useLang, useT } from '../i18n'
import { Ornament } from './Ornament'
import { LilyDivider, RingsLine } from './Ornaments'
import { Countdown, eventInstant } from './Countdown'
import { PhoneScrollbar } from './PhoneScrollbar'
import './InviteCard.css'

type Props = {
  template: InviteTemplate
  /** "card": papel avulso; "screen": preenche a tela do celular, com rolagem */
  variant?: 'card' | 'screen'
  /** Oculta o conteúdo para leitores de tela (miniaturas decorativas) */
  decorative?: boolean
  className?: string
}

/**
 * Convite de demonstração montado em HTML/SVG. O tamanho do texto acompanha
 * a largura do cartão (container queries), então o mesmo componente serve para
 * miniaturas, celular e destaque.
 */
export function InviteCard({ template, variant = 'card', decorative = false, className = '' }: Props) {
  const { lang } = useLang()
  const t = useT()
  const sample = sampleIn(template, lang)
  const theme = themes[template.theme]
  const { date, weekday } = sample
  const [first, second] = sample.names
  const style = {
    '--inv-paper': theme.paper,
    '--inv-ink': theme.ink,
    '--inv-accent': theme.accent,
    '--inv-soft': theme.soft,
  } as CSSProperties

  // modelos com arte própria: a capa de verdade, fotografada do convite
  if (template.art) {
    return <img src={template.art.thumb} alt={decorative ? '' : templateTitle(template, lang)} aria-hidden={decorative || undefined} className={`invite-thumb invite-thumb--${variant} ${className}`} />
  }

  return (
    <div
      className={`invite invite--${variant} invite--${template.ornament} invite--frame-${template.frame} ${second ? '' : 'invite--single'} ${className}`}
      style={style}
      aria-hidden={decorative || undefined}
      tabIndex={variant === 'screen' && !decorative ? 0 : undefined}
    >
      {variant === 'screen' && !decorative && <PhoneScrollbar />}
      <div className="invite__inner">
        <div className="invite__frame" aria-hidden="true" />
        <Ornament type={template.ornament} className="invite__ornament" />
        <p className="invite__kicker">{sample.kicker}</p>
        <p className="invite__names">
          <span>{first}</span>
          {second && (
            <>
              <span className="invite__amp">&amp;</span>
              <span>{second}</span>
            </>
          )}
        </p>
        {sample.subtitle && <p className="invite__subtitle">{sample.subtitle}</p>}
        <p className="invite__text">{sample.invitation}</p>
        <div className="invite__divider" aria-hidden="true">
          <span />
        </div>
        <p className="invite__date">{date}</p>
        <p className="invite__meta">
          {weekday} · {sample.time}
        </p>
        <p className="invite__place">{sample.place}</p>
        <p className="invite__city">{sample.city}</p>

        {variant === 'screen' && (
          <div className="invite__more">
            <p className="invite__count-kicker">{t('site.invite.countdown')}</p>
            <Countdown
              className="invite__count"
              target={eventInstant(template.sample.date, template.sample.time)}
              labels={[t('site.invite.days'), t('site.invite.hours'), t('site.invite.minutes'), t('site.invite.seconds')]}
            />
            <LilyDivider className="invite__lily" />
            <RingsLine className="invite__rings" />
            <p className="invite__section-title">{t('site.invite.sectionTitle')}</p>
            <p className="invite__text">{t('site.invite.moreText')}</p>
            <p className="invite__sample-note">{t('site.invite.sampleNote')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
