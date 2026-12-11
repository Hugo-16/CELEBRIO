import type { CSSProperties } from 'react'
import { styleLabel, type EventCategory } from '../content/events'
import { copy } from '../content/copy'
import { templatesByCategory, themes, type InviteTemplate } from '../content/templates'
import { paths } from '../lib/router'
import { saveSelection } from '../lib/platform'
import { InviteCard } from '../components/InviteCard'
import { PhoneFrame } from '../components/PhoneFrame'
import { Price } from '../components/Price'
import { ArrowRight } from '../components/Icons'
import { FlowLayout } from './FlowLayout'

type Props = { category: EventCategory; template: InviteTemplate }

const paletteNames: Record<keyof typeof themes, string> = {
  creme: 'Papel creme com detalhes em vinho',
  champanhe: 'Papel champanhe com tinta vinho',
  porcelana: 'Papel porcelana com detalhes em índigo',
  indigo: 'Fundo índigo com letras em creme',
  vinho: 'Fundo vinho com letras em creme',
}

/** Etapa 3: detalhes do modelo escolhido */
export function DetailPage({ category, template: t }: Props) {
  const others = templatesByCategory(category.id).filter((o) => o.id !== t.id)

  return (
    <FlowLayout
      step={2}
      category={category.id}
      template={t.id}
      back={{ href: paths.models(category.id), label: `Voltar aos modelos de ${category.phrase}` }}
      eyebrow={`${category.name} · ${t.styles.map(styleLabel).join(' · ')}`}
      title={
        <>
          Modelo <span className="script flow__script">{t.name}</span>
        </>
      }
      lead="Ótima escolha! Confira os detalhes do convite com calma antes de seguir."
      docTitle={`Modelo ${t.name}`}
    >
      <div className="detail">
        <div className="detail__visual" style={{ '--backdrop': themes[t.theme].backdrop } as CSSProperties}>
          <div className="detail__paper">
            <InviteCard template={t} decorative />
          </div>
          <div className="detail__phone">
            <PhoneFrame label={`Convite ${t.name} no celular, com dados de exemplo`}>
              <InviteCard key={t.id} template={t} variant="screen" />
            </PhoneFrame>
          </div>
        </div>

        <div className="detail__info">
          <p className="detail__desc">{t.description}</p>
          <Price className="detail__price" />

          <dl className="detail__facts">
            <div>
              <dt>Evento</dt>
              <dd>{category.name}</dd>
            </div>
            <div>
              <dt>Estilo</dt>
              <dd>{t.styles.map(styleLabel).join(', ')}</dd>
            </div>
            <div>
              <dt>Cores</dt>
              <dd>{paletteNames[t.theme]}</dd>
            </div>
            <div>
              <dt>Formato</dt>
              <dd>Convite digital para celular, aberto por um link</dd>
            </div>
          </dl>

          <h2 className="detail__subtitle">O que vai no convite</h2>
          <ul className="detail__list">
            <li>{t.sample.names.length > 1 ? 'Nomes de quem celebra' : 'Nome de quem celebra ou título do evento'}</li>
            <li>Data, dia da semana e horário</li>
            <li>Local da celebração</li>
            <li>Mensagem para os convidados</li>
            <li>Informações extras, como traje, mapa ou recados</li>
          </ul>

          <div className="detail__actions">
            <a
              href={paths.customize(category.id, t.id)}
              className="btn btn--primary"
              onClick={() => saveSelection(t)}
            >
              Continuar com este modelo
              <ArrowRight />
            </a>
            <a href={paths.models(category.id)} className="btn">
              Ver outros modelos
            </a>
          </div>

          <p className="gallery__note">
            <span className="badge">Demonstração</span> {copy.gallery.note}
          </p>
        </div>
      </div>

      {others.length > 0 && (
        <div className="detail__others">
          <h2 className="detail__subtitle">Outros modelos de {category.phrase}</h2>
          <ul className="mini" role="list">
            {others.map((o) => (
              <li key={o.id}>
                <a
                  href={paths.detail(category.id, o.id)}
                  className="mini__card"
                  style={{ '--backdrop': themes[o.theme].backdrop } as CSSProperties}
                >
                  <span className="mini__stage">
                    <InviteCard template={o} decorative />
                  </span>
                  <span className="mini__name">{o.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </FlowLayout>
  )
}
