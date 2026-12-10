import { copy } from '../content/copy'
import { LilyMark } from './LilyMark'
import { FoldTitle } from './FoldTitle'
import './About.css'

export function About() {
  return (
    <section id="sobre" className="section about" aria-labelledby="sobre-title">
      <div className="container about__grid">
        <div className="about__art" data-reveal aria-hidden="true">
          <div className="about__oval">
            <LilyMark className="about__lily" strokeWidth={1.1} />
          </div>
        </div>
        <div data-reveal>
          <p className="eyebrow">{copy.about.eyebrow}</p>
          <h2 id="sobre-title" className="section-title">
            <FoldTitle text={copy.about.title} />
          </h2>
          {copy.about.text.map((p) => (
            <p key={p.slice(0, 20)} className="about__text">
              {p}
            </p>
          ))}
          <p className="about__sign script">com carinho, Celebrio</p>
        </div>
      </div>
    </section>
  )
}
