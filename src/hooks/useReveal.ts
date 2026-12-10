import { type RefObject } from 'react'
import { gsap, motion, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion'

/**
 * Revela suavemente os elementos [data-reveal] ao entrarem na tela.
 * O conteúdo é visível por padrão; o estado oculto só é aplicado pelo JS
 * quando o movimento é permitido, então nada fica escondido sem animação.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, dependencies: unknown[] = []) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      // itens já visíveis na primeira tela não são escondidos
      const below = items.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92)
      gsap.set(below, { autoAlpha: 0, y: motion.rise })
      ScrollTrigger.batch(below, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: motion.slow,
            ease: motion.ease,
            stagger: 0.08,
            overwrite: true,
          }),
      })
    },
    { scope, dependencies, revertOnUpdate: true },
  )
}
