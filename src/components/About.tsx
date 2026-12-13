import { useT } from '../i18n'
import { LilyMark } from './LilyMark'
import { FoldTitle } from './FoldTitle'
import './About.css'

export function About() {
  const t = useT()
  return (
    <section id="sobre" className="section about" aria-labelledby="sobre-title">
      <div className="container about__grid">
        <div className="about__art" data-reveal aria-hidden="true">
          <div className="about__oval">
            <LilyMark className="about__lily" strokeWidth={1.1} />
          </div>
        </div>
        <div data-reveal>
          <p className="eyebrow">{t('site.about.eyebrow')}</p>
          <h2 id="sobre-title" className="section-title">
            <FoldTitle text={t('site.about.title')} />
          </h2>
          {(['p1', 'p2'] as const).map((p) => (
            <p key={p} className="about__text">
              {t(`site.about.${p}`)}
            </p>
          ))}
          <p className="about__sign script">{t('site.about.sign')}</p>
        </div>
      </div>
    </section>
  )
}
