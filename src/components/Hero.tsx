import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useT } from '../i18n'
import { siteConfig } from '../config/site'
import { paths } from '../lib/router'
import { useMyInvites } from '../app/myInvites'
import { findTemplate, templateTitle, templates } from '../content/templates'
import { gsap, isTouchDevice, motion, prefersReducedMotion, useGSAP } from '../lib/motion'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import SplitText from './reactbits/SplitText'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ArrowRight } from './Icons'
import { PriceAll } from './PriceAll'
import './Hero.css'

// o convite completo (com a abertura em vídeo) carrega à parte, para não pesar a página
const HeroInvite = lazy(() => import('./HeroInvite'))

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const main = findTemplate('laco-cetim') ?? templates[0]
  const reduced = useReducedMotion()
  const t = useT()
  const { hasInvites } = useMyInvites()
  // som do convite de exemplo: botão bem visível acima do celular, para quem só está pesquisando
  const [muted, setMuted] = useState(false)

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
            <a href={hasInvites ? paths.profile() : paths.home('modelos')} className="btn btn--primary">
              {hasInvites ? t('site.header.seeInvites') : t('site.hero.primaryCta')}
              <ArrowRight />
            </a>
          </div>
          <PriceAll className="hero__price" />
          <p className="hero__weekly">
            <span className="hero__weekly-dot" aria-hidden="true" />
            <strong>{t('site.hero.weekly.title')}</strong>
            <span>{t('site.hero.weekly.text')}</span>
          </p>
        </div>

        <div className="hero__visual">
          {siteConfig.heroMusic && (
            <div className="hero__sound">
              <span className="hero__sound-note">{t('site.hero.music.note')}</span>
              <button type="button" className={`hero__sound-btn ${muted ? '' : 'is-on'}`} aria-pressed={!muted} aria-label={t('site.hero.music.label')} onClick={() => setMuted((m) => !m)}>
                <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
                {muted ? t('site.hero.music.off') : t('site.hero.music.on')}
              </button>
            </div>
          )}
          <div className="hero__phone" role="region" aria-label={t('site.hero.phoneLabel', { name: templateTitle(main) })}>
            <PhoneFrame className="hero__phoneframe">
              <Suspense fallback={<InviteCard template={main} variant="screen" decorative />}>
                <HeroInvite muted={muted} onMutedChange={setMuted} />
              </Suspense>
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
