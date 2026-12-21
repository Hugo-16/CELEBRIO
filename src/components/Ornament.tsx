import type { Motif } from '../content/motifs'
import { LilyMark } from './LilyMark'
import { Balloons, Cap, Diamond, Dove, Laurel, Mobile, OliveSprig, PartyHat, Reveal, Rings, Sparkle, Teapot } from './EventMotifs'

/** Ornamentos originais em traço fino usados nos convites de demonstração */
export function Ornament({ type, className }: { type: Motif; className?: string }) {
  switch (type) {
    case 'lily':
      return <LilyMark className={className} strokeWidth={1} />
    case 'lavender':
      return <Lavender className={className} />
    case 'leaves':
      return <Leaves className={className} />
    case 'night':
      return <Night className={className} />
    case 'line':
      return <LineBranch className={className} />
    case 'rings':
      return <Rings className={className} />
    case 'diamond':
      return <Diamond className={className} />
    case 'balloons':
      return <Balloons className={className} />
    case 'party':
      return <PartyHat className={className} />
    case 'mobile':
      return <Mobile className={className} />
    case 'reveal':
      return <Reveal className={className} />
    case 'teapot':
      return <Teapot className={className} />
    case 'cap':
      return <Cap className={className} />
    case 'dove':
      return <Dove className={className} />
    case 'olive':
      return <OliveSprig className={className} />
    case 'sparkle':
      return <Sparkle className={className} />
    case 'laurel':
      return <Laurel className={className} />
  }
}

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

function Lavender({ className }: { className?: string }) {
  // dois ramos de lavanda cruzados com pequenos botões
  const sprig = (x: number, rot: number, key: string) => {
    const buds = Array.from({ length: 9 }, (_, i) => {
      const y = -30 - i * 7
      const side = i % 2 === 0 ? 1 : -1
      return (
        <ellipse key={i} cx={side * 2.6} cy={y} rx="2.1" ry="3.4" transform={`rotate(${side * 28} ${side * 2.6} ${y})`} />
      )
    })
    return (
      <g key={key} transform={`translate(${x} 120) rotate(${rot})`}>
        <path d="M0 0 C-1 -30 1 -60 0 -96" />
        {buds}
        <path d="M0 -14 C-8 -18 -12 -24 -14 -32" />
        <path d="M0 -20 C7 -24 10 -29 12 -36" />
      </g>
    )
  }
  return (
    <svg viewBox="0 0 120 130" className={className} {...common}>
      {sprig(52, -14, 'a')}
      {sprig(66, 12, 'b')}
      {sprig(60, -1, 'c')}
      <path d="M50 112 C56 108 64 108 70 112 M54 108 C52 102 56 100 60 104 C64 100 68 102 66 108" />
    </svg>
  )
}

function Leaves({ className }: { className?: string }) {
  const leaf = (x: number, y: number, r: number, l = 18) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M0 0 C5 ${-l * 0.35} 4 ${-l * 0.75} 0 ${-l} C-4 ${-l * 0.75} -5 ${-l * 0.35} 0 0Z`} />
      <path d={`M0 -1 L0 ${-l * 0.85}`} />
    </g>
  )
  return (
    <svg viewBox="0 0 200 70" className={className} {...common}>
      <path d="M8 52 C50 30 90 28 100 36 C110 28 150 30 192 52" />
      {leaf(26, 43, -70)}
      {leaf(40, 37, -30)}
      {leaf(56, 33, -78)}
      {leaf(70, 31, -20)}
      {leaf(86, 32, -60)}
      {leaf(174, 43, 70)}
      {leaf(160, 37, 30)}
      {leaf(144, 33, 78)}
      {leaf(130, 31, 20)}
      {leaf(114, 32, 60)}
      <circle cx="100" cy="36" r="3" />
      <circle cx="100" cy="36" r="0.9" fill="currentColor" />
    </svg>
  )
}

function Night({ className }: { className?: string }) {
  const star = (x: number, y: number, s: number) => (
    <path
      key={`${x}${y}`}
      d={`M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25}Z`}
      fill="currentColor"
      stroke="none"
    />
  )
  return (
    <svg viewBox="0 0 160 80" className={className} {...common}>
      <path d="M86 14 A26 26 0 1 0 104 58 A21 21 0 1 1 86 14Z" />
      {star(40, 24, 4)}
      {star(128, 18, 3)}
      {star(24, 52, 2.4)}
      {star(140, 50, 3.4)}
      {star(58, 64, 2)}
      {star(118, 70, 2)}
      <circle cx="70" cy="10" r="0.9" fill="currentColor" />
      <circle cx="146" cy="32" r="0.9" fill="currentColor" />
      <circle cx="14" cy="30" r="0.9" fill="currentColor" />
    </svg>
  )
}

function LineBranch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 40" className={className} {...common}>
      <path d="M6 26 C60 26 80 14 110 18 C140 22 160 30 214 22" />
      <path d="M110 18 C114 10 122 6 130 6 C126 12 120 16 110 18Z" />
      <path d="M96 19 C92 12 84 9 76 10 C80 16 88 19 96 19Z" />
      <path d="M128 22 C134 28 142 30 148 28 C144 23 136 21 128 22Z" />
    </svg>
  )
}
