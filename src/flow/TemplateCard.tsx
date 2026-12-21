import type { CSSProperties } from 'react'
import { styleLabel } from '../content/events'
import { templateTitle, themes, type InviteTemplate } from '../content/templates'
import { paths } from '../lib/router'
import { tx, useLang, useT } from '../i18n'
import { TemplateScreen } from '../components/TemplateScreen'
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
      <div className="tcard__stage" style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}>
        <TemplateScreen template={tpl} className="tcard__phone" label={t('site.flow.detail.phoneLabel', { name: templateTitle(tpl, lang) })} />
      </div>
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
