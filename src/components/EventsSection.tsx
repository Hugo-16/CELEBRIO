import { useT } from '../i18n'
import { EventGrid } from './EventGrid'
import { FoldTitle } from './FoldTitle'

/** Seção de destaque da página inicial: "Qual momento você vai celebrar?" */
export function EventsSection() {
  const t = useT()
  return (
    <section id="eventos" className="section events-section" aria-labelledby="eventos-title">
      <div className="container">
        <div className="section-head section-head--center" data-reveal>
          <p className="eyebrow">{t('site.events.eyebrow')}</p>
          <h2 id="eventos-title" className="section-title">
            <FoldTitle text={t('site.events.title')} />
          </h2>
          <p className="section-lead">{t('site.events.lead')}</p>
        </div>
        <EventGrid />
        <p className="events-section__note" data-reveal>
          <span className="script">{t('site.events.invite')}</span>
        </p>
      </div>
    </section>
  )
}
