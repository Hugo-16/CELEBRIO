import { useLang, useT } from '../i18n'
import { formatInvitePrice, formatPhotosPrice } from '../lib/price'
import { IconPaper, IconPen, IconShare } from './Icons'
import { FoldTitle } from './FoldTitle'
import './HowItWorks.css'

const steps = [
  { id: 'choose', Icon: IconPaper },
  { id: 'personalize', Icon: IconPen },
  { id: 'share', Icon: IconShare },
]

export function HowItWorks() {
  const t = useT()
  const { lang } = useLang()
  return (
    <section id="como-funciona" className="section how" aria-labelledby="como-title">
      <div className="container">
        <div className="section-head section-head--center" data-reveal>
          <p className="eyebrow">{t('site.how.eyebrow')}</p>
          <h2 id="como-title" className="section-title">
            <FoldTitle text={t('site.how.title')} />
          </h2>
          <p className="section-lead">{t('site.how.lead')}</p>
        </div>

        <ol className="how__steps">
          {steps.map(({ id, Icon }, i) => {
            return (
              <li key={id} className="how__step" data-reveal>
                <span className="how__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="how__icon">
                  <Icon />
                </span>
                <h3 className="how__title">{t(`site.how.steps.${id}.title`)}</h3>
                <p className="how__text">{t(`site.how.steps.${id}.text`)}</p>
              </li>
            )
          })}
        </ol>
        <p className="how__price" data-reveal>
          {t('site.how.price', { price: formatInvitePrice(lang), photosPrice: formatPhotosPrice(lang) })}
        </p>
      </div>
    </section>
  )
}
