import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { copy } from '../content/copy'
import { templates } from '../content/templates'
import { InviteCard } from './InviteCard'
import GlareHover from './reactbits/GlareHover'
import { PhoneFrame } from './PhoneFrame'
import { ChevronLeft, ChevronRight, Close } from './Icons'
import { FoldTitle } from './FoldTitle'
import './Gallery.css'

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  const open = (i: number, opener: HTMLElement) => {
    openerRef.current = opener
    setIndex(i)
  }

  const close = useCallback(() => dialogRef.current?.close(), [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (index !== null && !d.open) d.showModal()
  }, [index])

  const go = (dir: 1 | -1) =>
    setIndex((i) => (i === null ? i : (i + dir + templates.length) % templates.length))

  const current = index !== null ? templates[index] : null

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
        {templates.map((t, i) => (
          <li key={t.id} className="gallery__item" data-reveal>
            <button
              type="button"
              className="gcard"
              onClick={(e) => open(i, e.currentTarget)}
              aria-haspopup="dialog"
              style={{ '--backdrop': t.theme.backdrop } as CSSProperties}
            >
              <span className="gcard__stage">
                {/* brilho acetinado de papel ao passar o mouse (GlareHover, React Bits) */}
                <GlareHover
                  className="gcard__sheen"
                  width="100%"
                  borderRadius="var(--radius-sm, 6px)"
                  variant="sheen"
                  glareColor="#FFFDF8"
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
                <span className="gcard__style">{t.style}</span>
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
      </div>

      <dialog
        ref={dialogRef}
        className="preview"
        aria-labelledby="preview-title"
        onClose={() => {
          setIndex(null)
          openerRef.current?.focus()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
      >
        {current && (
          <div className="preview__body">
            <button type="button" className="preview__close" onClick={close} aria-label="Fechar prévia">
              <Close />
            </button>
            <div className="preview__phone">
              <PhoneFrame>
                <InviteCard key={current.id} template={current} variant="screen" />
              </PhoneFrame>
            </div>
            <div className="preview__info">
              <p className="gcard__style">{current.style}</p>
              <h3 id="preview-title" className="preview__title">
                Modelo {current.name}
              </h3>
              <p className="preview__desc">{current.description}</p>
              <p className="preview__hint">Role dentro do celular para ver o convite completo.</p>
              <p className="gallery__note">
                <span className="badge">Demonstração</span> {copy.gallery.note}
              </p>
              <div className="preview__nav">
                <button type="button" className="btn" onClick={() => go(-1)} aria-label="Modelo anterior">
                  <ChevronLeft />
                </button>
                <span className="preview__count" aria-live="polite">
                  {index! + 1} de {templates.length}
                </span>
                <button type="button" className="btn" onClick={() => go(1)} aria-label="Próximo modelo">
                  <ChevronRight />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
