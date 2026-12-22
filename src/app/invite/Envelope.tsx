import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion'
import type { InviteContent } from '../backend/types'

type Props = {
  envelope: InviteContent['envelope']
  names: string[]
  tapLabel: string
  skipLabel: string
  onOpened: () => void
}

const initialsOf = (names: string[]) =>
  names
    .filter(Boolean)
    .map((n) => n.trim()[0]?.toUpperCase())
    .join('')

/**
 * Envelope de abertura. O convidado toca, o lacre (ou laço) se solta, a aba
 * abre, o cartão sobe e o envelope some revelando a capa.
 * Com "reduzir movimento", vira um fade curto.
 */
export function Envelope({ envelope, names, tapLabel, skipLabel, onOpened }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [opening, setOpening] = useState(false)
  const done = useRef(false)

  const finish = () => {
    if (done.current) return
    done.current = true
    onOpened()
  }

  useEffect(() => () => void gsap.killTweensOf('*'), [])

  const open = () => {
    if (opening) return
    setOpening(true)
    const el = root.current!
    if (prefersReducedMotion()) {
      gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish })
      return
    }
    const q = gsap.utils.selector(el)
    gsap
      .timeline({ defaults: { ease: 'power2.inOut' }, onComplete: finish })
      .to(q('.ienv__hint'), { opacity: 0, duration: 0.2 })
      .to(q('.ienv__mark'), { scale: 1.12, duration: 0.18, ease: 'power1.out' }, 0)
      .to(q('.ienv__mark'), { scale: 0, opacity: 0, duration: 0.32, ease: 'power2.in' }, 0.18)
      .to(q('.ienv__ribbon'), { scaleX: 0, opacity: 0, duration: 0.45 }, 0.15)
      .to(q('.ienv__flap'), { rotateX: 180, duration: 0.7 }, 0.35)
      .set(q('.ienv__flap'), { zIndex: 0 }, 0.7)
      .to(q('.ienv__card'), { yPercent: -62, duration: 0.8, ease: 'power2.out' }, 0.85)
      .to(q('.ienv__body'), { yPercent: 30, opacity: 0, duration: 0.7 }, 1.45)
      .to(q('.ienv__card'), { scale: 1.6, opacity: 0, duration: 0.7 }, 1.55)
      .to(el, { opacity: 0, duration: 0.45 }, 1.85)
  }

  const label = envelope.mark === 'custom' ? envelope.text : envelope.mark === 'names' ? names.filter(Boolean).join(' & ') : envelope.mark === 'initials' ? initialsOf(names) : ''

  return (
    <div ref={root} className={`ienv ienv--${envelope.color} ienv--${envelope.style} ${opening ? 'is-opening' : ''}`}>
      <button type="button" className="ienv__stage" onClick={open} aria-label={tapLabel}>
        <span className="ienv__body">
          <span className="ienv__card" aria-hidden="true">
            <span className="ienv__card-line" />
          </span>
          <span className="ienv__back" aria-hidden="true" />
          <span className="ienv__pocket" aria-hidden="true" />
          <span className="ienv__flap" aria-hidden="true" />
          {envelope.style === 'ribbon' && <span className="ienv__ribbon" aria-hidden="true" />}
          {(envelope.style === 'seal' || envelope.style === 'ribbon') && label && (
            <span className={`ienv__mark ${envelope.mark === 'names' || envelope.mark === 'custom' ? 'ienv__mark--names' : ''}`} aria-hidden="true">
              {label}
            </span>
          )}
          {envelope.style === 'plain' && label && (
            <span className="ienv__mark ienv__mark--plain" aria-hidden="true">
              {label}
            </span>
          )}
        </span>
        <span className="ienv__hint">{tapLabel}</span>
      </button>
      <button type="button" className="ienv__skip" onClick={finish}>
        {skipLabel}
      </button>
    </div>
  )
}
