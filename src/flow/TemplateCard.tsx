import type { CSSProperties } from 'react'
import { styleLabel } from '../content/events'
import { themes, type InviteTemplate } from '../content/templates'
import { paths } from '../lib/router'
import { InviteCard } from '../components/InviteCard'
import { ArrowRight } from '../components/Icons'

type Props = {
  template: InviteTemplate
  onPreview: () => void
}

/** Cartão de modelo na etapa 2: imagem, nome, descrição, estilo e as duas ações */
export function TemplateCard({ template: t, onPreview }: Props) {
  const titleId = `modelo-${t.id}`
  return (
    <article className="tcard" aria-labelledby={titleId}>
      <button
        type="button"
        className="tcard__stage"
        onClick={onPreview}
        style={{ '--backdrop': themes[t.theme].backdrop } as CSSProperties}
        aria-label={`Visualizar o convite ${t.name}`}
        aria-haspopup="dialog"
      >
        <InviteCard template={t} decorative className="tcard__invite" />
      </button>
      <div className="tcard__body">
        <ul className="tcard__tags" aria-label="Estilos">
          {t.styles.map((s) => (
            <li key={s}>{styleLabel(s)}</li>
          ))}
        </ul>
        <h2 id={titleId} className="tcard__name">
          {t.name}
        </h2>
        <p className="tcard__desc">{t.description}</p>
        <div className="tcard__actions">
          <button type="button" className="btn btn--small" onClick={onPreview} aria-haspopup="dialog">
            Visualizar convite
          </button>
          <a href={paths.detail(t.category, t.id)} className="btn btn--primary btn--small">
            Escolher este modelo
            <ArrowRight />
          </a>
        </div>
      </div>
    </article>
  )
}
