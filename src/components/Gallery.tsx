import { useState, type CSSProperties } from 'react'
import { tx, useLang, useT } from '../i18n'
import { findCategory } from '../content/events'
import { showcaseTemplates, styleSummary, templateTitle, themes } from '../content/templates'
import { paths } from '../lib/router'
import { InviteCard } from './InviteCard'
import GlareHover from './reactbits/GlareHover'
import { InvitePreviewDialog } from './InvitePreviewDialog'
import { ArrowRight } from './Icons'
import { FoldTitle } from './FoldTitle'
import './Gallery.css'

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const t = useT()
  const { lang } = useLang()

  return (
    <section id="modelos" className="section gallery" aria-labelledby="modelos-title">
      <div className="container">
        <div className="section-head gallery__head" data-reveal>
          <p className="eyebrow">{t('site.gallery.eyebrow')}</p>
          <h2 id="modelos-title" className="section-title">
            <FoldTitle text={t('site.gallery.title')} />
          </h2>
          <p className="section-lead">{t('site.gallery.lead')}</p>
        </div>
      </div>

      <ul className="gallery__list" role="list">
        {showcaseTemplates.map((tpl, i) => (
          <li key={tpl.id} className="gallery__item" data-reveal>
            <button
              type="button"
              className="gcard"
              onClick={() => setIndex(i)}
              aria-haspopup="dialog"
              style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}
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
                  <InviteCard template={tpl} decorative className="gcard__invite" />
                </GlareHover>
              </span>
              <span className="gcard__body">
                <span className="gcard__style">
                  {tx(findCategory(tpl.category)?.name, lang) || styleSummary(tpl)}
                </span>
                <span className="gcard__name">{templateTitle(tpl, lang)}</span>
                <span className="gcard__desc">{tx(tpl.description, lang)}</span>
                <span className="gcard__cta">
                  {t('site.gallery.preview')}{' '}
                  <span className="visually-hidden">{t('site.gallery.previewOf', { name: templateTitle(tpl, lang) })}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="container">
        <p className="gallery__note">
          <span className="badge">{t('site.gallery.badge')}</span> {t('site.gallery.note')}
        </p>
        <div className="gallery__more">
          <a href={paths.events()} className="btn btn--primary">
            {t('site.gallery.all')}
            <ArrowRight />
          </a>
        </div>
      </div>

      <InvitePreviewDialog items={showcaseTemplates} index={index} onIndexChange={setIndex} />
    </section>
  )
}
