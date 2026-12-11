import { useId } from 'react'

/**
 * Cantoneira ornamental em filete dourado (canto superior esquerdo; os
 * outros cantos são espelhados por CSS). Dourado envelhecido, discreto.
 */
export function GoldCorner({ className }: { className?: string }) {
  const id = useId()
  const leaf = (x: number, y: number, r: number) => (
    <path
      transform={`translate(${x} ${y}) rotate(${r})`}
      d="M0 0 C4 -4 4 -10 0 -15 C-4 -10 -4 -4 0 0Z"
    />
  )
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C4A574" />
          <stop offset="0.5" stopColor="#A98A55" />
          <stop offset="1" stopColor="#C4A574" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 118 V34 Q6 6 34 6 H118" />
        <path d="M13 92 V40 Q13 13 40 13 H92" opacity="0.6" />
        <path d="M24 40 C24 30 30 24 40 24 C46 24 48 30 44 33 C41 35 37 33 38 30" />
        <path d="M20 20 l4 -4 l4 4 l-4 4z" />
        {leaf(6, 66, 55)}
        {leaf(6, 66, 125)}
        {leaf(66, 6, 145)}
        {leaf(66, 6, 215)}
        <g fill={`url(#${id})`} stroke="none">
          <circle cx="6" cy="118" r="1.4" />
          <circle cx="118" cy="6" r="1.4" />
          <circle cx="13" cy="96" r="1" />
          <circle cx="96" cy="13" r="1" />
        </g>
      </g>
    </svg>
  )
}
