import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * Identidade de movimento (personalidade "premium" do motion-design-skill):
 * uma curva assinatura, três durações, sem overshoot.
 */
export const motion = {
  ease: 'power2.out', // desaceleração suave para entradas
  easeInOut: 'power2.inOut',
  quick: 0.18,
  base: 0.5,
  slow: 0.9,
  rise: 18, // distância de entrada em px — pequena, para não "pular"
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { gsap, ScrollTrigger, useGSAP }

/**
 * Celulares e tablets (toque, sem mouse): usamos versões mais leves das
 * animações — só opacidade e deslocamento, sem desfoque nem dobras 3D —
 * para manter 60 quadros por segundo.
 */
export const isTouchDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches
