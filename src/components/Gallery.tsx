import { useState, type CSSProperties } from 'react'
import { copy } from '../content/copy'
import { findCategory } from '../content/events'
import { showcaseTemplates, styleSummary, themes } from '../content/templates'
import { paths } from '../lib/router'
import { InviteCard } from './InviteCard'
import GlareHover from './reactbits/GlareHover'
import { InvitePreviewDialog } from './InvitePreviewDialog'
import { ArrowRight } from './Icons'
import { FoldTitle } from './FoldTitle'
import './Gallery.css'

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <section id="modelos" className="section gallery" aria-labelledby="modelos-title">
      <div className="container">
        <div className="section-head gallery__head" data-reveal>
          <p className="eyebrow">{copy.gallery.eyebrow}</p>
          <h2 id="modelos-title" className="section-title">
            <FoldTitle text={copy.gallery.title} />
          </h2>
          <p className="section-lead">{copy.gallery.lead}</p>
        </div>
      </div>

      <ul className="gallery__list" role="list">
        {showcaseTemplates.map((t, i) => (
          <li key={t.id} className="gallery__item" data-reveal>
            <button
              type="button"
              className="gcard"
              onClick={() => setIndex(i)}
              aria-haspopup="dialog"
              style={{ '--backdrop': themes[t.theme].backdrop } as CSSProperties}
            >
              <span className="gcard__stage">
                {/* brilho acetinado de papel ao passar o mouse (GlareHover, React Bits) */}
                <GlareHover
                  className="gcard__sheen"
                  width="100%"
                  borderRadius="var(--radius-sm, 6px)"
                  variant="sheen"
                  glareColor="#FEFBF6"
                  glareOpacity={0.3}
                  glareAngle={-35}
                  glareSize={38}
                  softness={1}
                  blendMode="normal"
                  rimGlint={false}
                  transitionDuration={900}
                >
                  <InviteCard template={t} decorative className="gcard__invite" />
                </GlareHover>
              </span>
              <span className="gcard__body">
                <span className="gcard__style">
                  {findCategory(t.category)?.name ?? styleSummary(t)}
                </span>
                <span className="gcard__name">{t.name}</span>
                <span className="gcard__desc">{t.description}</span>
                <span className="gcard__cta">
                  Ver prévia <span className="visually-hidden">do modelo {t.name}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="container">
        <p className="gallery__note">
          <span className="badge">Demonstração</span> {copy.gallery.note}
        </p>
        <div className="gallery__more">
          <a href={paths.events()} className="btn btn--primary">
            {copy.gallery.all}
            <ArrowRight />
          </a>
        </div>
      </div>

      <InvitePreviewDialog items={showcaseTemplates} index={index} onIndexChange={setIndex} />
    </section>
  )
}
