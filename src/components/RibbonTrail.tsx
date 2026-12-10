import { useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import Ribbons from './ribbons/Ribbons'

/**
 * Rastro de fita no cursor usando o componente <Ribbons /> do React Bits,
 * ajustado à paleta e às regras da Celebrio:
 * - cores: creme (fundo), índigo e vinho como fio fino de contraste (paleta Pantone);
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
const RIBBON_COLORS = ['#F5E1C1', '#39418A', '#742428'] // Pantone P 17-1 C, P 102-8 C, P 50-16 C

export function RibbonTrail({ enabled = true }: { enabled?: boolean }) {
  const reduced = useReducedMotion()
  const [capable] = useState(canRun)
  if (!enabled || reduced || !capable) return null

  return (
    <Ribbons
      colors={RIBBON_COLORS}
      shape="comet"
      thickness={9}
      length={1.1}
      spread={5}
      stiffness={0.55}
      bounce={0.3}
      wave={0.15}
      softness={0.5}
      opacity={0.4}
      fade
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 60 }}
    />
  )
}
