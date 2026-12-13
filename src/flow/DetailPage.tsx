import type { CSSProperties } from 'react'
import { styleLabel, type EventCategory } from '../content/events'
import { templateTitle, templatesByCategory, themes, type InviteTemplate } from '../content/templates'
import { paths } from '../lib/router'
import { saveSelection } from '../lib/platform'
import { tx, useLang, useT } from '../i18n'
import { InviteCard } from '../components/InviteCard'
import { PhoneFrame } from '../components/PhoneFrame'
import { Price } from '../components/Price'
import { ArrowRight } from '../components/Icons'
import { FlowLayout } from './FlowLayout'
import { Slotted } from './Slotted'

type Props = { category: EventCategory; template: InviteTemplate }

/** Etapa 3: detalhes do modelo escolhido. "Continuar" leva ao assistente de criação (#/criar). */
export function DetailPage({ category, template: tpl }: Props) {
  const t = useT()
  const { lang } = useLang()
  const others = templatesByCategory(category.id).filter((o) => o.id !== tpl.id)
  const name = tx(category.name, lang)
  const phrase = tx(category.phrase, lang)
  const title = templateTitle(tpl, lang)

  return (
    <FlowLayout
      step={2}
      category={category.id}
      template={tpl.id}
      back={{ href: paths.models(category.id), label: t('site.flow.detail.back', { event: phrase }) }}
      eyebrow={`${name} · ${tpl.styles.map((s) => styleLabel(s)).join(' · ')}`}
      title={
        <Slotted text={t('site.flow.detail.title')}>
          <span className="script flow__script">{title}</span>
        </Slotted>
      }
      lead={t('site.flow.detail.lead')}
      docTitle={t('site.flow.detail.title', { name: title })}
    >
      <div className="detail">
        <div className="detail__visual" style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}>
          <div className="detail__paper">
            <InviteCard template={tpl} decorative />
          </div>
          <div className="detail__phone">
            <PhoneFrame label={t('site.flow.detail.phoneLabel', { name: title })}>
              <InviteCard key={tpl.id} template={tpl} variant="screen" />
            </PhoneFrame>
          </div>
        </div>

        <div className="detail__info">
          <p className="detail__desc">{tx(tpl.description, lang)}</p>
          <Price className="detail__price" />

          <dl className="detail__facts">
            <div>
              <dt>{t('site.flow.detail.event')}</dt>
              <dd>{name}</dd>
            </div>
            <div>
              <dt>{t('site.flow.detail.style')}</dt>
              <dd>{tpl.styles.map((s) => styleLabel(s)).join(', ')}</dd>
            </div>
            <div>
              <dt>{t('site.flow.detail.colors')}</dt>
              <dd>{t(`site.palettes.${tpl.theme}`)}</dd>
            </div>
            <div>
              <dt>{t('site.flow.detail.format')}</dt>
              <dd>{t('site.flow.detail.formatValue')}</dd>
            </div>
          </dl>

          <h2 className="detail__subtitle">{t('site.flow.detail.includesTitle')}</h2>
          <ul className="detail__list">
            <li>
              {tpl.sample.names.length > 1 ? t('site.flow.detail.includesNames') : t('site.flow.detail.includesName')}
            </li>
            <li>{t('site.flow.detail.includesDate')}</li>
            <li>{t('site.flow.detail.includesPlace')}</li>
            <li>{t('site.flow.detail.includesMessage')}</li>
            <li>{t('site.flow.detail.includesExtras')}</li>
          </ul>

          <div className="detail__actions">
            <a
              href={paths.create(tpl.id, category.id)}
              className="btn btn--primary"
              onClick={() => saveSelection(tpl)}
            >
              {t('site.flow.detail.continue')}
              <ArrowRight />
            </a>
            <a href={paths.models(category.id)} className="btn">
              {t('site.flow.detail.others')}
            </a>
          </div>

          <p className="gallery__note">
            <span className="badge">{t('site.gallery.badge')}</span> {t('site.gallery.note')}
          </p>
        </div>
      </div>

      {others.length > 0 && (
        <div className="detail__others">
          <h2 className="detail__subtitle">{t('site.flow.detail.othersTitle', { event: phrase })}</h2>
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
                  <span className="mini__name">{templateTitle(o, lang)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </FlowLayout>
  )
}
