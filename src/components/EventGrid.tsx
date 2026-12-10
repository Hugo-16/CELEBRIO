import { eventCategories } from '../content/events'
import { templatesByCategory } from '../content/templates'
import { paths } from '../lib/router'
import { Ornament } from './Ornament'
import { ArrowRight } from './Icons'
import './EventGrid.css'

/** Cartões das categorias de evento. Cada cartão leva aos modelos daquela categoria. */
export function EventGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Title = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="events" role="list">
      {eventCategories.map((c, i) => {
        const count = templatesByCategory(c.id).length
        return (
          <li key={c.id} className="events__item" data-reveal>
            <a href={paths.models(c.id)} className={`ecard ecard--${i % 2 ? 'indigo' : 'wine'}`}>
              <span className="ecard__art" aria-hidden="true">
                <Ornament type={c.motif} className="ecard__motif" />
              </span>
              <span className="ecard__body">
                <Title className="ecard__name">{c.name}</Title>
                <span className="ecard__tagline">{c.tagline}</span>
                <span className="ecard__cta">
                  {count === 1 ? '1 modelo' : `${count} modelos`}
                  <ArrowRight />
                </span>
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
