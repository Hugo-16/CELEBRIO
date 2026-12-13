import { useRef } from 'react'
import { useT } from '../i18n'
import { findTemplate, styleSummary, templateTitle, templates } from '../content/templates'
import { gsap, motion, prefersReducedMotion, useGSAP } from '../lib/motion'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import { Replay } from './Icons'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { FoldTitle } from './FoldTitle'
import './Featured.css'

/**
 * Convite em destaque com abertura de envelope.
 * Estado padrão (HTML/CSS) = convite já aberto e legível. Com movimento
 * permitido, o GSAP fecha o envelope e o abre ao entrar na tela (~2,4 s, uma vez).
 */
export function Featured() {
  const root = useRef<HTMLElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const featured = findTemplate('sereno') ?? templates[0]
  const t = useT()

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: motion.easeInOut },
      })
      tl.set(q('.env'), { autoAlpha: 1, yPercent: 0 })
        .set(q('.env__flap'), { rotateX: 0, zIndex: 4 })
        .set(q('.env__card'), { yPercent: 0 })
        .set(q('.env__letter'), { autoAlpha: 0, scale: 0.92 })
        .to(q('.env__flap'), { rotateX: 180, duration: 0.7 }, 0.35)
        .set(q('.env__flap'), { zIndex: 1 }, 0.7)
        .to(q('.env__card'), { yPercent: -58, duration: 0.8, ease: motion.ease }, 1.0)
        .to(q('.env'), { yPercent: 25, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 1.75)
        .to(q('.env__letter'), { autoAlpha: 1, scale: 1, duration: 0.8, ease: motion.ease }, 1.85)
      // estado inicial "fechado" antes de rolar até a seção
      tl.progress(0).pause()
      tlRef.current = tl

      const st = gsap.timeline({
        scrollTrigger: {
          trigger: q('.featured__stage')[0],
          start: 'top 70%',
          once: true,
          onEnter: () => tl.play(0),
        },
      })
      return () => st.kill()
    },
    { scope: root },
  )

  const reduced = useReducedMotion()
  const replay = () => tlRef.current?.restart()

  return (
    <section className="section featured" ref={root} aria-labelledby="destaque-title">
      <div className="container featured__grid">
        <div className="featured__copy" data-reveal>
          <p className="eyebrow">{t('site.featured.eyebrow')}</p>
          <h2 id="destaque-title" className="section-title">
            <FoldTitle text={t('site.featured.title')} />
          </h2>
          <p className="section-lead">{t('site.featured.lead')}</p>
          <ul className="featured__facts" role="list">
            <li>
              <span>{t('site.featured.model')}</span> {templateTitle(featured)} · {styleSummary(featured)}
            </li>
            <li>
              <span>{t('site.featured.palette')}</span> {t('site.featured.paletteValue')}
            </li>
            <li>
              <span>{t('site.featured.reading')}</span> {t('site.featured.readingValue')}
            </li>
          </ul>
          {!reduced && (
            <button type="button" className="btn featured__replay" onClick={replay}>
              <Replay />
              {t('site.featured.replay')}
            </button>
          )}
        </div>

        <div className="featured__stage">
          <PhoneFrame
            className="featured__phone"
            label={t('site.featured.phoneLabel', { name: templateTitle(featured) })}
          >
            <div className="env-scene">
              <div className="env" aria-hidden="true">
                <div className="env__back" />
                <div className="env__slot">
                  <div className="env__card">
                    <InviteCard template={featured} decorative />
                  </div>
                </div>
                <div className="env__flap" />
                <div className="env__pocket" />
              </div>
              <div className="env__letter">
                <InviteCard template={featured} variant="screen" decorative />
              </div>
            </div>
          </PhoneFrame>
        </div>
      </div>
    </section>
  )
}
