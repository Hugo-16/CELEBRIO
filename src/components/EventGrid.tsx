import { eventCategories } from '../content/events'
import { templatesByCategory } from '../content/templates'
import { paths } from '../lib/router'
import { tx, useLang, useT } from '../i18n'
import { Ornament } from './Ornament'
import { ArrowRight } from './Icons'
import './EventGrid.css'

/** Cartões das categorias de evento. Cada cartão leva aos modelos daquela categoria; sem modelo pronto, só avisa "Em breve". */
export function EventGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Title = headingLevel === 2 ? 'h2' : 'h3'
  const t = useT()
  const { lang } = useLang()
  return (
    <ul className="events" role="list">
      {eventCategories.map((c, i) => {
        const count = templatesByCategory(c.id).length
        const Card = count ? 'a' : 'div'
        return (
          <li key={c.id} className="events__item" data-reveal>
            <Card {...(count ? { href: paths.models(c.id) } : {})} className={`ecard ecard--${i % 2 ? 'indigo' : 'wine'} ${count ? '' : 'ecard--soon'}`}>
              <span className="ecard__art" aria-hidden="true">
                <Ornament type={c.motif} className="ecard__motif" />
              </span>
              <span className="ecard__body">
                <Title className="ecard__name">{tx(c.name, lang)}</Title>
                <span className="ecard__tagline">{tx(c.tagline, lang)}</span>
                <span className="ecard__cta">
                  {count === 0 ? t('site.events.soon') : count === 1 ? t('site.events.countOne') : t('site.events.countOther', { n: count })}
                  {count > 0 && <ArrowRight />}
                </span>
              </span>
            </Card>
          </li>
        )
      })}
      <li className="events__item events__item--custom" data-reveal>
        <a href={paths.home('sob-medida')} className="ecard-custom">
          <span className="ecard-custom__body">
            <span className="ecard-custom__eyebrow">{t('site.custom.eyebrow')}</span>
            <Title className="ecard-custom__name">{t('site.custom.title')}</Title>
            <span className="ecard-custom__text">{t('site.custom.card')}</span>
          </span>
          <span className="ecard__cta">
            {t('site.custom.cardCta')}
            <ArrowRight />
          </span>
        </a>
      </li>
    </ul>
  )
}
