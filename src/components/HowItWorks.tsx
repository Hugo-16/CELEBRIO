import { copy } from '../content/copy'
import { IconPaper, IconPen, IconShare } from './Icons'
import { FoldTitle } from './FoldTitle'
import './HowItWorks.css'

const icons = [IconPaper, IconPen, IconShare]

export function HowItWorks() {
  return (
    <section id="como-funciona" className="section how" aria-labelledby="como-title">
      <div className="container">
        <div className="section-head section-head--center" data-reveal>
          <p className="eyebrow">{copy.how.eyebrow}</p>
          <h2 id="como-title" className="section-title">
            <FoldTitle text={copy.how.title} />
          </h2>
          <p className="section-lead">{copy.how.lead}</p>
        </div>

        <ol className="how__steps">
          {copy.how.steps.map((s, i) => {
            const Icon = icons[i]
            return (
              <li key={s.title} className="how__step" data-reveal>
                <span className="how__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="how__icon">
                  <Icon />
                </span>
                <h3 className="how__title">{s.title}</h3>
                <p className="how__text">{s.text}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
