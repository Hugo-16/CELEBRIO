import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { copy } from '../content/copy'
import { styleSummary, type InviteTemplate } from '../content/templates'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import { Price } from './Price'
import { ChevronLeft, ChevronRight, Close } from './Icons'
import './Gallery.css'

type Props = {
  items: InviteTemplate[]
  /** índice aberto; null = fechado */
  index: number | null
  onIndexChange: (index: number | null) => void
  /** botões extras abaixo da descrição (ex.: "Escolher este modelo") */
  actions?: (template: InviteTemplate) => ReactNode
}

/**
 * Prévia do convite em tela de celular, usada na vitrine da página inicial
 * e na etapa "Escolha o modelo". Setas do teclado trocam de modelo.
 */
export function InvitePreviewDialog({ items, index, onIndexChange, actions }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  // fecha com animação de saída (instantâneo se o movimento for reduzido)
  const close = useCallback(() => {
    const d = dialogRef.current
    if (!d?.open || d.classList.contains('is-closing')) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.close()
      return
    }
    d.classList.add('is-closing')
    window.setTimeout(() => {
      d.classList.remove('is-closing')
      d.close()
    }, 250)
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (index !== null && !d.open) {
      openerRef.current = document.activeElement as HTMLElement | null
      d.showModal()
    }
  }, [index])

  const go = (dir: 1 | -1) =>
    onIndexChange(index === null ? index : (index + dir + items.length) % items.length)

  const current = index !== null ? items[index] : null

  return (
    <dialog
      ref={dialogRef}
      className="preview"
      aria-labelledby="preview-title"
      onClose={() => {
        onIndexChange(null)
        openerRef.current?.focus()
      }}
      onCancel={(e) => {
        // tecla Esc: usa a mesma saída suave
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (items.length < 2) return
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
    >
      {current && (
        <div className="preview__body">
          <button type="button" className="preview__close" onClick={close} aria-label="Fechar prévia">
            <Close />
          </button>
          <div className="preview__phone preview__swap" key={`p-${current.id}`}>
            <PhoneFrame>
              <InviteCard key={current.id} template={current} variant="screen" />
            </PhoneFrame>
          </div>
          <div className="preview__info preview__swap" key={`i-${current.id}`}>
            <p className="gcard__style">{styleSummary(current)}</p>
            <h3 id="preview-title" className="preview__title">
              Modelo {current.name}
            </h3>
            <p className="preview__desc">{current.description}</p>
            <Price className="preview__price" />
            <p className="preview__hint">Role dentro do celular para ver o convite completo.</p>
            {actions && <div className="preview__actions">{actions(current)}</div>}
            <p className="gallery__note">
              <span className="badge">Demonstração</span> {copy.gallery.note}
            </p>
            {items.length > 1 && (
              <div className="preview__nav">
                <button type="button" className="btn" onClick={() => go(-1)} aria-label="Modelo anterior">
                  <ChevronLeft />
                </button>
                <span className="preview__count" aria-live="polite">
                  {index! + 1} de {items.length}
                </span>
                <button type="button" className="btn" onClick={() => go(1)} aria-label="Próximo modelo">
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
