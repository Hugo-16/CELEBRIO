import { copy } from '../content/copy'
import { FoldTitle } from './FoldTitle'
import './Benefits.css'

export function Benefits() {
  const now = copy.benefits.items.filter((b) => !b.soon)
  const soon = copy.benefits.items.filter((b) => b.soon)
  return (
    <section className="section benefits" aria-labelledby="dif-title">
      <div className="container benefits__grid">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{copy.benefits.eyebrow}</p>
          <h2 id="dif-title" className="section-title">
            <FoldTitle text={copy.benefits.title} />
          </h2>
        </div>

        <ul className="benefits__list" role="list">
          {now.map((b, i) => (
            <li key={b.title} className="benefit" data-reveal>
              <span className="benefit__mark" aria-hidden="true">
                {['i', 'ii', 'iii'][i]}
              </span>
              <div>
                <h3 className="benefit__title">{b.title}</h3>
                <p className="benefit__text">{b.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="benefits__soon" data-reveal>
          <p className="benefits__soon-label">Próximos passos da plataforma</p>
          <ul role="list">
            {soon.map((b) => (
              <li key={b.title} className="soon">
                <div>
                  <h3 className="soon__title">{b.title}</h3>
                  <p className="soon__text">{b.text}</p>
                </div>
                <span className="badge badge--soon">Em desenvolvimento</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
