import { useId } from 'react'
import corner from '../assets/ornaments/arabesco-canto.svg?raw'
import divider from '../assets/ornaments/divisor-lirios.svg?raw'
import rings from '../assets/ornaments/aliancas.svg?raw'
import './Ornaments.css'

/**
 * Ornamentos originais da Celebrio em SVG (src/assets/ornaments).
 * Todos usam currentColor: a cor vem do CSS de quem usa.
 */
function Raw({ svg, className }: { svg: string; className: string }) {
  const id = useId().replace(/:/g, '')
  // ids internos (máscaras, filtros) ficam únicos quando há várias cópias na página
  const html = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/id="(\w+)"/g, `id="$1${id}"`).replace(/url\(#(\w+)\)/g, `url(#$1${id})`)
  return <span className={`orn ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
}

/** Arabesco de canto. side="right" espelha para o canto direito. */
export function CornerFlourish({ side = 'left', className = '' }: { side?: 'left' | 'right'; className?: string }) {
  return <Raw svg={corner} className={`orn--corner orn--${side} ${className}`} />
}

/** Divisor horizontal com lírio no centro */
export function LilyDivider({ className = '' }: { className?: string }) {
  return <Raw svg={divider} className={`orn--divider ${className}`} />
}

/** Alianças entrelaçadas a traço */
export function RingsLine({ className = '' }: { className?: string }) {
  return <Raw svg={rings} className={`orn--rings ${className}`} />
}
