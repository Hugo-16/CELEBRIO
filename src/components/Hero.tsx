import { useRef } from 'react'
import { copy } from '../content/copy'
import { paths } from '../lib/router'
import { templates } from '../content/templates'
import { gsap, motion, prefersReducedMotion, useGSAP } from '../lib/motion'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import { LilyMark } from './LilyMark'
import SplitText from './reactbits/SplitText'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ArrowRight } from './Icons'
import { GoldCorner } from './GoldCorner'
import './Hero.css'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const main = templates[0]
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const tl = gsap.timeline({ defaults: { ease: motion.ease, duration: motion.slow } })
      // o título principal entra palavra por palavra pelo SplitText (abaixo);
      // aqui ficam a frase cursiva, o texto e os botões
      tl.from('.hero__copy > :not(.hero__title)', { y: motion.rise, autoAlpha: 0, stagger: 0.09 })
        .from('.hero__script', { y: 10, autoAlpha: 0, duration: 1.2 }, 0.95)
        .from('.hero__phone', { y: 28, autoAlpha: 0, duration: 1.1 }, 0.15)
        .from('.hero__sprig', { autoAlpha: 0, scale: 0.96, duration: 1.4, transformOrigin: '50% 100%' }, 0.5)
    },
    { scope: root },
  )

  return (
    <section id="inicio" className="hero" ref={root} aria-labelledby="hero-title">
      {/* filetes dourados nos cantos da seção */}
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <GoldCorner key={c} className={`hero__corner hero__corner--${c}`} />
      ))}
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <h1 id="hero-title" className="hero__title">
            {reduced ? (
              copy.hero.title
            ) : (
              <SplitText
                text={copy.hero.title}
                tag="span"
                className="hero__split"
                splitType="words"
                effect="blur"
                trigger="load"
                delay={90}
                duration={1.1}
                ease="power2.out"
                textAlign="inherit"
              />
            )}{' '}
            <span className="script hero__script">{copy.hero.titleScript}</span>
          </h1>
          <p className="hero__lead">{copy.hero.lead}</p>
          <div className="hero__actions">
            <a href={paths.events()} className="btn btn--primary">
              {copy.hero.primaryCta}
              <ArrowRight />
            </a>
            <a href="#como-funciona" className="btn">
              {copy.hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <LilyMark className="hero__sprig" strokeWidth={1} />
          <div className="hero__phone">
            <PhoneFrame label={`Prévia de convite digital no celular: modelo ${main.name}, com dados de exemplo`}>
              <InviteCard template={main} variant="screen" decorative />
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
