import type { CSSProperties } from 'react'
import { formatSampleDate, themes, type InviteTemplate } from '../content/templates'
import { Ornament } from './Ornament'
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
  const { sample } = template
  const theme = themes[template.theme]
  const { date, weekday } = formatSampleDate(sample.date)
  const [first, second] = sample.names
  const style = {
    '--inv-paper': theme.paper,
    '--inv-ink': theme.ink,
    '--inv-accent': theme.accent,
    '--inv-soft': theme.soft,
  } as CSSProperties

  return (
    <div
      className={`invite invite--${variant} invite--${template.ornament} invite--frame-${template.frame} ${second ? '' : 'invite--single'} ${className}`}
      style={style}
      aria-hidden={decorative || undefined}
    >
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
            <p className="invite__section-title">A celebração</p>
            <p className="invite__text">
              Esta área mostra como informações extras, como mapa, traje, lista de presentes ou recados,
              podem aparecer no convite.
            </p>
            <p className="invite__sample-note">Convite de demonstração · dados de exemplo</p>
          </div>
        )}
      </div>
    </div>
  )
}
