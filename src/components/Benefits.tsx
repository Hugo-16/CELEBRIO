import { useT } from '../i18n'
import { FoldTitle } from './FoldTitle'
import './Benefits.css'

const items = ['mobile', 'yours', 'share']
/** recursos do painel (confirmação de presença, lista de convidados) */
const extras = ['rsvp', 'guests']

export function Benefits() {
  const t = useT()
  return (
    <section className="section benefits" aria-labelledby="dif-title">
      <div className="container benefits__grid">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{t('site.benefits.eyebrow')}</p>
          <h2 id="dif-title" className="section-title">
            <FoldTitle text={t('site.benefits.title')} />
          </h2>
        </div>

        <ul className="benefits__list" role="list">
          {items.map((id, i) => (
            <li key={id} className="benefit" data-reveal>
              <span className="benefit__mark" aria-hidden="true">
                {['i', 'ii', 'iii'][i]}
              </span>
              <div>
                <h3 className="benefit__title">{t(`site.benefits.items.${id}.title`)}</h3>
                <p className="benefit__text">{t(`site.benefits.items.${id}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="benefits__soon" data-reveal>
          <p className="benefits__soon-label">{t('site.benefits.extrasLabel')}</p>
          <ul role="list">
            {extras.map((id) => (
              <li key={id} className="soon">
                <div>
                  <h3 className="soon__title">{t(`site.benefits.extras.${id}.title`)}</h3>
                  <p className="soon__text">{t(`site.benefits.extras.${id}.text`)}</p>
                </div>
                <span className="badge badge--soon">{t('site.benefits.extrasBadge')}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
