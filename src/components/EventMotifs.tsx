/**
 * Ilustrações originais em traço fino, uma para cada tipo de celebração.
 * Usam `currentColor`, então herdam a cor do convite ou do cartão.
 */
const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

type P = { className?: string }

const star = (x: number, y: number, s: number, key?: string) => (
  <path
    key={key ?? `${x}-${y}`}
    d={`M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25}Z`}
    fill="currentColor"
    stroke="none"
  />
)

const leaf = (x: number, y: number, r: number, l = 9) => (
  <g key={`${x}-${y}-${r}`} transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d={`M0 0 C3 ${-l * 0.35} 2.4 ${-l * 0.75} 0 ${-l} C-2.4 ${-l * 0.75} -3 ${-l * 0.35} 0 0Z`} />
  </g>
)

export function Rings({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <circle cx="49" cy="55" r="21" />
      <circle cx="49" cy="55" r="17.5" opacity="0.55" />
      <circle cx="72" cy="55" r="21" />
      <circle cx="72" cy="55" r="17.5" opacity="0.55" />
      <path d="M43 34 L46 27 H52 L55 34 L49 39Z" />
      <path d="M43 34 H55 M46 27 L49 34 L52 27" opacity="0.7" />
      {star(30, 24, 3)}
      {star(94, 30, 2.4)}
      {star(86, 16, 1.6)}
    </svg>
  )
}

export function Diamond({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <circle cx="60" cy="60" r="22" />
      <circle cx="60" cy="60" r="18.5" opacity="0.55" />
      <path d="M47 32 L53 23 H67 L73 32 L60 41Z" />
      <path d="M47 32 H73 M53 23 L57 32 L60 41 L63 32 L67 23" opacity="0.7" />
      <path d="M38 22 L42 26 M82 22 L78 26 M60 10 V16" opacity="0.8" />
      {star(30, 46, 2.6)}
      {star(92, 50, 3)}
    </svg>
  )
}

export function Balloons({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <ellipse cx="42" cy="32" rx="13" ry="16" />
      <ellipse cx="62" cy="24" rx="14" ry="17" />
      <ellipse cx="81" cy="35" rx="12" ry="15" />
      <path d="M38 22 C39 19 41 18 43 18" opacity="0.6" />
      <path d="M57 14 C58 11 61 10 63 10" opacity="0.6" />
      <path d="M40 48 L42 51 L44 48Z M60 41 L62 44 L64 41Z M79 50 L81 53 L83 50Z" />
      <path d="M42 51 C44 62 56 70 61 80" />
      <path d="M62 44 C60 56 64 68 61 80" />
      <path d="M81 53 C78 64 66 72 61 80" />
      <path d="M61 80 C56 76 53 79 56 82 C58 84 61 81 61 80 C61 81 64 84 66 82 C69 79 66 76 61 80Z" />
      {star(22, 20, 2.4)}
      {star(100, 18, 2)}
      <circle cx="98" cy="60" r="1" fill="currentColor" />
      <circle cx="24" cy="62" r="1" fill="currentColor" />
    </svg>
  )
}

export function PartyHat({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      {/* bandeirinhas */}
      <path d="M10 10 Q60 30 110 10" />
      <path d="M18 13 L22 24 L29 16.5 M35 17.8 L41 28.5 L47 19.6 M73 19.6 L79 28.5 L85 17.8 M91 16.5 L98 24 L102 13" />
      {/* chapéu de festa com pompom */}
      <path d="M60 36 L42 78 C52 83 68 83 78 78 Z" />
      <path d="M54.5 49 C58 52 63 52 66 50 M49 62 C56 67 65 67 71.5 62.5" opacity="0.7" />
      <circle cx="60" cy="57.5" r="1.3" fill="currentColor" />
      <circle cx="53" cy="72" r="1.3" fill="currentColor" />
      <circle cx="66" cy="73" r="1.3" fill="currentColor" />
      <path d="M60 36 L60 28 M60 36 L53.5 31 M60 36 L66.5 31 M60 36 L52.5 37 M60 36 L67.5 37" />
      {/* confetes e serpentina */}
      <path d="M22 74 C28 70 22 64 28 60 C34 56 28 50 34 46" opacity="0.8" />
      <path d="M98 74 C92 70 98 64 92 60 C86 56 92 50 86 46" opacity="0.8" />
      {star(18, 48, 2.6)}
      {star(102, 46, 3)}
      <circle cx="36" cy="80" r="1" fill="currentColor" />
      <circle cx="88" cy="80" r="1" fill="currentColor" />
    </svg>
  )
}

export function Mobile({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <path d="M60 4 V18" />
      <circle cx="60" cy="4" r="2" />
      <path d="M22 26 Q60 12 98 26" />
      <path d="M28 24 V44 M60 18 V52 M92 24 V40" opacity="0.7" />
      {star(28, 52, 7)}
      <path d="M66 56 A11 11 0 1 0 64 74 A8.5 8.5 0 1 1 66 56Z" />
      <path d="M82 50 C80 44 86 40 90 43 C92 38 100 38 101 44 C106 44 107 51 102 52 H84 C80 52 79 50 82 50Z" />
      <circle cx="44" cy="34" r="1" fill="currentColor" />
      <circle cx="76" cy="32" r="1" fill="currentColor" />
    </svg>
  )
}

export function Reveal({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <rect x="38" y="50" width="44" height="32" rx="1.5" />
      <path d="M34 42 L84 37 L85 45 L35 50Z" />
      <path d="M60 50 V82" />
      <path d="M59 40 C52 30 44 34 50 40 M59 40 C64 29 73 32 67 39" />
      <path d="M53 18 C53 10 67 10 67 18 C67 23 60 23 60 28" />
      <circle cx="60" cy="32.5" r="1.2" fill="currentColor" />
      {star(28, 26, 2.6)}
      {star(92, 22, 3)}
      <path d="M24 44 l3 -2 M96 42 l-3 -3 M30 12 l2 3 M88 10 l-2 3" />
    </svg>
  )
}

export function Teapot({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <path d="M40 46 C38 66 48 78 60 78 C72 78 82 66 80 46Z" />
      <path d="M40 46 H80" />
      <path d="M46 46 C48 38 72 38 74 46" />
      <circle cx="60" cy="35" r="2.6" />
      <path d="M80 50 C92 48 94 64 80 66" />
      <path d="M41 54 C32 52 28 46 22 42 C24 50 30 58 42 64" />
      <path d="M44 82 H76" />
      <path d="M60 58 C57 54 52 57 55 61 L60 66 L65 61 C68 57 63 54 60 58Z" />
      <path d="M52 28 C50 22 55 20 53 14 M66 28 C64 22 69 20 67 14" opacity="0.6" />
    </svg>
  )
}

export function Cap({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <path d="M22 34 L60 20 L98 34 L60 48Z" />
      <path d="M38 41 V56 C48 63 72 63 82 56 V41" />
      <path d="M60 34 L88 38 V56" />
      <path d="M86 56 L88 66 L90 56Z" />
      <path d="M30 84 C22 76 20 66 22 58" />
      {leaf(23, 62, -10)}
      {leaf(23, 70, -50)}
      {leaf(26, 77, -70)}
      <path d="M90 84 C98 76 100 66 98 58" />
      {leaf(97, 62, 10)}
      {leaf(97, 70, 50)}
      {leaf(94, 77, 70)}
      {star(60, 10, 2.6)}
    </svg>
  )
}

export function Dove({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      <path d="M34 50 C40 42 50 40 58 44 C62 32 74 22 92 18 C86 28 82 36 76 44 C86 42 96 44 102 48 C90 54 78 58 66 58 C58 66 46 68 38 64 L28 70 L32 60 C30 56 31 53 34 50Z" />
      <path d="M58 44 C62 48 64 52 66 58" opacity="0.6" />
      <circle cx="40" cy="49" r="1" fill="currentColor" />
      <path d="M33 51 L27 52 L32 54" />
      <path d="M27 53 C22 58 18 64 16 72" />
      {leaf(22, 58, -120, 8)}
      {leaf(19, 64, -60, 8)}
      {leaf(17, 70, -130, 7)}
      {star(98, 74, 2.2)}
      {star(82, 80, 1.6)}
    </svg>
  )
}

/** folha de oliveira: longa e estreita, com nervura central */
const oliveLeaf = (x: number, y: number, r: number, l = 15) => (
  <g key={`ol-${x}-${y}-${r}`} transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d={`M0 0 C2.2 ${-l * 0.3} 2.2 ${-l * 0.72} 0 ${-l} C-2.2 ${-l * 0.72} -2.2 ${-l * 0.3} 0 0Z`} />
    <path d={`M0 -1.5 L0 ${-l * 0.8}`} opacity="0.5" />
  </g>
)

/** florzinha de cinco pétalas com miolo */
const blossom = (x: number, y: number, s = 2.6, rot = 0) => (
  <g key={`bl-${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
    {Array.from({ length: 5 }, (_, i) => (
      <ellipse key={i} cx="0" cy={-s} rx={s * 0.55} ry={s * 0.85} transform={`rotate(${i * 72})`} />
    ))}
    <circle cx="0" cy="0" r={s * 0.28} fill="currentColor" stroke="none" />
  </g>
)

export function OliveSprig({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      {/* ramo principal */}
      <path d="M30 82 C44 66 56 50 66 38 C74 28 82 20 94 12" />
      {/* folhas alternadas, para cima à esquerda e para a direita */}
      {oliveLeaf(39, 71, -18, 14)}
      {oliveLeaf(45, 64, 98, 14)}
      {oliveLeaf(51, 57, -14, 15)}
      {oliveLeaf(63, 42, -10, 14)}
      {oliveLeaf(69, 35, 100, 14)}
      {oliveLeaf(78, 25, -4, 12)}
      {oliveLeaf(84, 19, 104, 11)}
      {oliveLeaf(94, 12, 52, 10)}
      {/* azeitonas penduradas */}
      <path d="M57 50 C60 55 62 58 64 60" />
      <ellipse cx="65.5" cy="63.5" rx="2.6" ry="3.6" transform="rotate(-25 65.5 63.5)" />
      <path d="M57 50 C62 52 66 52 70 51" opacity="0.8" />
      <ellipse cx="73" cy="52" rx="2.4" ry="3.3" transform="rotate(-70 73 52)" />
      {/* flores pequenas */}
      <path d="M48 61 C43 58 39 54 36 50" opacity="0.8" />
      {blossom(34, 47, 2.6, 10)}
      <path d="M58 48 C55 42 53 38 52 33" opacity="0.8" />
      {blossom(51, 29.5, 2.3, 30)}
      <path d="M72 31 C69 26 68 22 68 18" opacity="0.8" />
      {blossom(68, 14.5, 2.2, -10)}
      <circle cx="44" cy="40" r="0.9" fill="currentColor" />
      <circle cx="82" cy="40" r="0.9" fill="currentColor" />
      {star(24, 26, 2.4)}
      {star(98, 66, 2.2)}
      {star(88, 78, 1.6)}
    </svg>
  )
}

export function Sparkle({ className }: P) {
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      {star(60, 44, 18)}
      {star(86, 24, 6)}
      {star(34, 64, 5)}
      {star(90, 64, 3)}
      {star(30, 24, 3)}
      <circle cx="60" cy="44" r="27" opacity="0.4" />
      <circle cx="74" cy="12" r="1" fill="currentColor" />
      <circle cx="18" cy="44" r="1" fill="currentColor" />
      <circle cx="104" cy="44" r="1" fill="currentColor" />
      <circle cx="56" cy="82" r="1" fill="currentColor" />
    </svg>
  )
}

export function Laurel({ className }: P) {
  const side = (dir: 1 | -1) => {
    const leaves = Array.from({ length: 7 }, (_, i) => {
      const t = i / 6
      const a = Math.PI * (0.95 - t * 0.75)
      const x = 60 + dir * Math.cos(a) * 34 * -1
      const y = 46 + Math.sin(a) * 34 * 0.9
      return leaf(Number(x.toFixed(1)), Number(y.toFixed(1)), dir * (-150 + t * 110), 10)
    })
    return (
      <g key={dir}>
        <path d={dir === 1 ? 'M60 82 C40 80 26 64 27 36' : 'M60 82 C80 80 94 64 93 36'} />
        {leaves}
      </g>
    )
  }
  return (
    <svg viewBox="0 0 120 90" className={className} {...common}>
      {side(1)}
      {side(-1)}
      {star(60, 22, 5)}
    </svg>
  )
}
