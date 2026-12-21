import { useState, type CSSProperties } from 'react'
import { tx, useLang, useT } from '../i18n'
import { eventCategories, findCategory } from '../content/events'
import { showcaseTemplates, styleSummary, templateTitle, templatesByCategory, themes } from '../content/templates'
import { saveSelection } from '../lib/platform'
import { paths } from '../lib/router'
import { TemplateScreen } from './TemplateScreen'
import { InvitePreviewDialog } from './InvitePreviewDialog'
import { ArrowRight } from './Icons'
import { FoldTitle } from './FoldTitle'
import { PriceAll } from './PriceAll'
import './Gallery.css'

/** abas: os destaques (quando há mais de um modelo) e cada evento; sem modelo pronto, a aba mostra "Em breve" */
const TABS = [...(showcaseTemplates.length > 1 ? ['destaques'] : []), ...eventCategories.map((c) => c.id)]

/**
 * Os convites logo abaixo do topo: abas por evento, toque para ver de perto e
 * "Escolher este modelo" já abre a criação (sem passar pela escolha de evento).
 */
export function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const [tab, setTab] = useState(TABS[0])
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

      {items.length === 0 && (
        <div className="container">
          <div className="gallery__soon" role="status">
            <span className="badge">{t('site.events.soon')}</span>
            <p>{t('site.flow.models.soon', { event: tx(findCategory(tab)?.phrase, lang) })}</p>
            <a href={paths.home('sob-medida')} className="custom-link">
              {t('site.custom.soon')}
            </a>
          </div>
        </div>
      )}

      <ul className={`gallery__list ${items.length < 3 ? 'gallery__list--few' : ''}`} role="list" key={tab} hidden={items.length === 0}>
        {items.map((tpl, i) => (
          <li key={tpl.id} className="gallery__item" data-reveal>
            <article className="gcard" style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties}>
              <div className="gcard__stage">
                <TemplateScreen template={tpl} className="gcard__phone" label={t('site.flow.detail.phoneLabel', { name: templateTitle(tpl, lang) })} />
              </div>
              <div className="gcard__body">
                <span className="gcard__style">{tx(findCategory(tpl.category)?.name, lang) || styleSummary(tpl)}</span>
                <h3 className="gcard__name">{templateTitle(tpl, lang)}</h3>
                <p className="gcard__desc">{tx(tpl.description, lang)}</p>
                <p className="gcard__hint">{t('site.gallery.scroll')}</p>
                <div className="gcard__actions">
                  <a href={paths.create(tpl.id, tpl.category)} className="btn btn--primary btn--small" onClick={() => saveSelection(tpl)}>
                    {t('site.flow.models.choose')}
                  </a>
                  <button type="button" className="btn btn--small" onClick={() => setIndex(i)} aria-haspopup="dialog">
                    {t('site.gallery.preview')} <span className="visually-hidden">{t('site.gallery.previewOf', { name: templateTitle(tpl, lang) })}</span>
                  </button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {items.length > 0 && (
        <div className="container">
          <p className={`gallery__note ${items.length < 3 ? 'gallery__note--center' : ''}`}>{t('site.gallery.note')}</p>
        </div>
      )}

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
