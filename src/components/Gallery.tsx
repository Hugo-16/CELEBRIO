import { useState, type CSSProperties } from 'react'
import { tx, useLang, useT } from '../i18n'
import { eventCategories, findCategory } from '../content/events'
import { showcaseTemplates, styleSummary, templateTitle, templatesByCategory, themes } from '../content/templates'
import { saveSelection } from '../lib/platform'
import { paths } from '../lib/router'
import { InviteCard } from './InviteCard'
import GlareHover from './reactbits/GlareHover'
import { InvitePreviewDialog } from './InvitePreviewDialog'
import { ArrowRight } from './Icons'
import { FoldTitle } from './FoldTitle'
import { PriceAll } from './PriceAll'
import { formatInvitePrice } from '../lib/price'
import './Gallery.css'

/** abas: os destaques (os mais bonitos) e cada evento que já tem modelos */
const TABS = ['destaques', ...eventCategories.filter((c) => templatesByCategory(c.id).length).map((c) => c.id)]

/**
 * Os convites logo abaixo do topo: abas por evento, toque para ver de perto e
 * "Escolher este modelo" já abre a criação (sem passar pela escolha de evento).
 */
export function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const [tab, setTab] = useState('destaques')
  const t = useT()
  const { lang } = useLang()
  const items = tab === 'destaques' ? showcaseTemplates : templatesByCategory(tab)

  return (
    <section id="modelos" className="section gallery" aria-labelledby="modelos-title">
      <div className="container">
        <div className="section-head gallery__head" data-reveal>
          <p className="eyebrow">{t('site.gallery.eyebrow')}</p>
          <h2 id="modelos-title" className="section-title">
            <FoldTitle text={t('site.gallery.title')} />
          </h2>
          <p className="section-lead">{t('site.gallery.lead')}</p>
          <PriceAll className="gallery__price" />
        </div>
        <div className="gallery__tabs" role="group" aria-label={t('site.gallery.tabs')}>
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={tab === id}
              onClick={() => {
                setTab(id)
                setIndex(null)
              }}
            >
              {id === 'destaques' ? t('site.gallery.featured') : tx(findCategory(id)?.name, lang)}
            </button>
          ))}
        </div>
      </div>

      <ul className="gallery__list" role="list" key={tab}>
        {items.map((tpl, i) => (
          <li key={tpl.id} className="gallery__item" data-reveal>
            <button type="button" className="gcard" onClick={() => setIndex(i)} aria-haspopup="dialog" style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}>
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
                <span className="gcard__top">
                  <span className="gcard__style">{tx(findCategory(tpl.category)?.name, lang) || styleSummary(tpl)}</span>
                  <span className="gcard__price">{formatInvitePrice(lang)}</span>
                </span>
                <span className="gcard__name">{templateTitle(tpl, lang)}</span>
                <span className="gcard__desc">{tx(tpl.description, lang)}</span>
                <span className="gcard__cta">
                  {t('site.gallery.preview')} <span className="visually-hidden">{t('site.gallery.previewOf', { name: templateTitle(tpl, lang) })}</span>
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
      </div>

      <InvitePreviewDialog
        items={items}
        index={index}
        onIndexChange={setIndex}
        actions={(tpl) => (
          <a href={paths.create(tpl.id, tpl.category)} className="btn btn--primary" onClick={() => saveSelection(tpl)}>
            {t('site.flow.models.choose')}
            <ArrowRight />
          </a>
        )}
      />
    </section>
  )
}
