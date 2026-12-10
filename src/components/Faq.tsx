import { copy } from '../content/copy'
import { faq } from '../content/faq'
import { Plus } from './Icons'
import { FoldTitle } from './FoldTitle'
import './Faq.css'

export function Faq() {
  return (
    <section id="perguntas" className="section faq" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{copy.faq.eyebrow}</p>
          <h2 id="faq-title" className="section-title">
            <FoldTitle text={copy.faq.title} />
          </h2>
        </div>
        <div className="faq__list" data-reveal>
          {faq.map((item) => (
            <details key={item.q} className="faq__item" name="faq">
              <summary>
                <span>{item.q}</span>
                <span className="faq__icon" aria-hidden="true">
                  <Plus />
                </span>
              </summary>
              <p className="faq__answer">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
