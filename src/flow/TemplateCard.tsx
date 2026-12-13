import type { CSSProperties } from 'react'
import { styleLabel } from '../content/events'
import { templateTitle, themes, type InviteTemplate } from '../content/templates'
import { paths } from '../lib/router'
import { tx, useLang, useT } from '../i18n'
import { InviteCard } from '../components/InviteCard'
import { ArrowRight } from '../components/Icons'

type Props = {
  template: InviteTemplate
  onPreview: () => void
}

/** Cartão de modelo na etapa 2: imagem, nome, descrição, estilo e as duas ações */
export function TemplateCard({ template: tpl, onPreview }: Props) {
  const t = useT()
  const { lang } = useLang()
  const titleId = `modelo-${tpl.id}`
  return (
    <article className="tcard" aria-labelledby={titleId}>
      <button
        type="button"
        className="tcard__stage"
        onClick={onPreview}
        style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}
        aria-label={t('site.flow.card.view', { name: templateTitle(tpl, lang) })}
        aria-haspopup="dialog"
      >
        <InviteCard template={tpl} decorative className="tcard__invite" />
      </button>
      <div className="tcard__body">
        <ul className="tcard__tags" aria-label={t('site.flow.card.styles')}>
          {tpl.styles.map((s) => (
            <li key={s}>{styleLabel(s)}</li>
          ))}
        </ul>
        <h2 id={titleId} className="tcard__name">
          {templateTitle(tpl, lang)}
        </h2>
        <p className="tcard__desc">{tx(tpl.description, lang)}</p>
        <div className="tcard__actions">
          <button type="button" className="btn btn--small" onClick={onPreview} aria-haspopup="dialog">
            {t('site.flow.card.preview')}
          </button>
          <a href={paths.detail(tpl.category, tpl.id)} className="btn btn--primary btn--small">
            {t('site.flow.models.choose')}
            <ArrowRight />
          </a>
        </div>
      </div>
    </article>
  )
}
