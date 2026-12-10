import { siteConfig } from '../config/site'
import { copy } from '../content/copy'
import { paths } from '../lib/router'
import { Ornament } from './Ornament'
import { ArrowRight } from './Icons'
import './FinalCta.css'

export function FinalCta() {
  return (
    <section className="section final" aria-labelledby="final-title">
      <div className="container">
        <div className="final__card" data-reveal>
          <Ornament type="leaves" className="final__ornament" />
          <h2 id="final-title" className="final__title">
            {copy.finalCta.title} <span className="script">{copy.finalCta.script}</span>
          </h2>
          <p className="final__text">{copy.finalCta.text}</p>
          <div className="final__actions">
            <a href={paths.events()} className="btn btn--primary">
              {copy.finalCta.primary}
              <ArrowRight />
            </a>
            {siteConfig.launchSignupUrl && (
              <a href={siteConfig.launchSignupUrl} className="btn" target="_blank" rel="noopener noreferrer">
                {copy.finalCta.follow}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
