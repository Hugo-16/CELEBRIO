import { Suspense, lazy, useEffect, useRef } from 'react'
import { useT } from '../i18n'
import { paths } from '../lib/router'
import { useMyInvites } from '../app/myInvites'
import { findTemplate, templateTitle, templates } from '../content/templates'
import { gsap, isTouchDevice, motion, prefersReducedMotion, useGSAP } from '../lib/motion'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import SplitText from './reactbits/SplitText'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ArrowRight } from './Icons'
import './Hero.css'

// o convite completo (com a abertura em vídeo) carrega à parte, para não pesar a página
const HeroInvite = lazy(() => import('./HeroInvite'))

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const main = findTemplate('laco-cetim') ?? templates[0]
  const reduced = useReducedMotion()
  const t = useT()
  const { hasInvites } = useMyInvites()

  // título da aba na página inicial, no idioma atual
  useEffect(() => {
    document.title = t('site.meta.title')
  }, [t])

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const tl = gsap.timeline({ defaults: { ease: motion.ease, duration: motion.slow } })
      // o título principal entra palavra por palavra pelo SplitText (abaixo);
      // aqui ficam a frase cursiva, o texto e os botões
      tl.from('.hero__copy > :not(.hero__title)', { y: motion.rise, autoAlpha: 0, stagger: 0.09 })
        .from('.hero__script', { y: 10, autoAlpha: 0, duration: 1.2 }, 0.95)
        .from('.hero__phone', { y: 28, autoAlpha: 0, duration: 1.1 }, 0.15)
    },
    { scope: root },
  )

  return (
    <section id="inicio" className="hero" ref={root} aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">{t('site.hero.eyebrow')}</p>
          <h1 id="hero-title" className="hero__title">
            {reduced ? (
              t('site.hero.title')
            ) : (
              <SplitText
                key={t('site.hero.title')}
                text={t('site.hero.title')}
                tag="span"
                className="hero__split"
                splitType="words"
                effect={isTouchDevice() ? 'fade' : 'blur'}
                trigger="load"
                delay={90}
                duration={1.1}
                ease="power2.out"
                textAlign="inherit"
              />
            )}{' '}
            <span className="script hero__script">{t('site.hero.titleScript')}</span>
          </h1>
          <p className="hero__lead">{t('site.hero.lead')}</p>
          <div className="hero__actions">
            <a href={hasInvites ? paths.profile() : paths.events()} className="btn btn--primary">
              {hasInvites ? t('site.header.seeInvites') : t('site.hero.primaryCta')}
              <ArrowRight />
            </a>
            <a href="#como-funciona" className="btn hero__secondary">
              {t('site.hero.secondaryCta')}
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__phone" role="region" aria-label={t('site.hero.phoneLabel', { name: templateTitle(main) })}>
            <PhoneFrame className="hero__phoneframe">
              <Suspense fallback={<InviteCard template={main} variant="screen" decorative />}>
                <HeroInvite />
              </Suspense>
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
