import { useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import Ribbons from './ribbons/Ribbons'

/**
 * Rastro de fita no cursor usando o componente <Ribbons /> do React Bits,
 * ajustado à paleta e às regras da Celebrio:
 * - traço fino em uma única cor sólida (vinho), sem degradê de cores nem brilho;
 * - camada fixa com pointer-events: none — não troca nem cobre o cursor;
 * - só ativa com mouse/trackpad, sem prefers-reduced-motion, sem economia de dados
 *   e em aparelhos com recursos suficientes; sem WebGL2 o componente não desenha nada.
 */
function canRun() {
  if (typeof window === 'undefined') return false
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const cores = nav.hardwareConcurrency ?? 4
  const mem = nav.deviceMemory ?? 4
  const saveData = nav.connection?.saveData ?? false
  return fine && cores >= 4 && mem >= 4 && !saveData
}

/** Cores do rastro, de trás para frente (tokens da marca) */
/** Uma única cor sólida da marca: vinho, Pantone P 50-16 C */
const RIBBON_COLORS = ['#742428']

export function RibbonTrail({ enabled = true }: { enabled?: boolean }) {
  const reduced = useReducedMotion()
  const [capable] = useState(canRun)
  if (!enabled || reduced || !capable) return null

  return (
    <Ribbons
      colors={RIBBON_COLORS}
      shape="even"
      thickness={2}
      length={0.8}
      spread={0}
      stiffness={0.4}
      bounce={0.15}
      wave={0}
      softness={0.2}
      opacity={0.55}
      fade
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 60 }}
    />
  )
}
