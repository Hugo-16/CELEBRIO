/**
 * Símbolo da Celebrio: buquê minimalista de lírios em traço único.
 * Desenho original em SVG, monocromático (usa currentColor).
 * O traço não escala com o tamanho (vector-effect), então fica nítido
 * tanto no cabeçalho quanto em versões grandes.
 */
type Props = {
  className?: string
  strokeWidth?: number
  title?: string
  /** Sem laço (ornamentos) */
  simple?: boolean
  /** Versão compacta com um só lírio, para tamanhos pequenos (cabeçalho, favicon) */
  single?: boolean
}

const petal = (L: number, W: number) =>
  `M0 0 C${W} ${-L * 0.28} ${W * 0.95} ${-L * 0.68} ${W * 0.28} ${-L * 0.92} ` +
  `Q${W * 0.42} ${-L * 1.0} ${W * 0.5} ${-L * 1.06} ` +
  `Q${W * 0.02} ${-L * 1.0} ${-W * 0.36} ${-L * 0.86} ` +
  `C${-W * 0.95} ${-L * 0.62} ${-W * 0.9} ${-L * 0.26} 0 0Z`

const rib = (L: number, W: number) => `M0 ${-L * 0.12} Q${W * 0.18} ${-L * 0.55} ${W * 0.26} ${-L * 0.86}`

type BloomProps = { x: number; y: number; s: number; r: number }

/** Flor de lírio em leve perspectiva: seis tépalas em estrela, estames com anteras */
function Bloom({ x, y, s, r }: BloomProps) {
  const back = [-60, 60, 180]
  const front = [-120, 0, 120]
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <g transform="scale(1 0.74)">
        {back.map((a) => (
          <g key={`b${a}`} transform={`rotate(${a})`}>
            <path d={petal(21, 5.6)} className="lily-petal" />
          </g>
        ))}
        {front.map((a) => (
          <g key={`f${a}`} transform={`rotate(${a})`}>
            <path d={petal(25, 6.4)} className="lily-petal" />
            <path d={rib(25, 6.4)} />
          </g>
        ))}
      </g>
      {[-128, -108, -90, -72, -52].map((a, i) => {
        const len = 12 + (i % 2 === 0 ? 3 : 0) + (i === 2 ? 2 : 0)
        const rad = (a * Math.PI) / 180
        const ex = Math.cos(rad) * len
        const ey = Math.sin(rad) * len
        return (
          <g key={`s${a}`}>
            <path d={`M0 0 Q${ex * 0.45} ${ey * 0.6} ${ex} ${ey}`} />
            <ellipse cx={ex} cy={ey} rx="1.6" ry="0.85" transform={`rotate(${a + 90} ${ex} ${ey})`} className="lily-dot" />
          </g>
        )
      })}
    </g>
  )
}

function Bud({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path className="lily-petal" d="M0 0 C4.6 -6 4.8 -17 0.6 -27 C-0.2 -28.5 -0.6 -28.5 -1 -27 C-4.8 -17 -4.4 -6 0 0Z" />
      <path d="M0 -3 Q1.2 -14 0 -25" />
    </g>
  )
}

function Leaf({ x, y, r, L = 30, W = 4.6 }: { x: number; y: number; r: number; L?: number; W?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M0 0 C${W} ${-L * 0.3} ${W * 0.8} ${-L * 0.7} 0 ${-L} C${-W * 0.6} ${-L * 0.68} ${-W * 0.9} ${-L * 0.3} 0 0Z`} />
      <path d={`M0 -2 Q${W * 0.15} ${-L * 0.5} 0 ${-L * 0.9}`} />
    </g>
  )
}

export function LilyMark({ className, strokeWidth = 1.2, title, simple = false, single = false }: Props) {
  if (single) {
    return (
      <svg
        className={className}
        viewBox="8 0 84 128"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={title ? 'img' : undefined}
        aria-hidden={title ? undefined : true}
        aria-label={title}
      >
        <style>{`.lily-mark-svg *{vector-effect:non-scaling-stroke}.lily-dot{fill:currentColor;stroke:none}.lily-petal{fill:var(--lily-fill,#FFFDF8)}`}</style>
        <g className="lily-mark-svg">
          <path d="M52 124 C52 100 50 80 46 60" />
          <path d="M51 96 C56 70 64 48 74 28" />
          <Leaf x={51} y={104} r={-50} L={30} W={5} />
          <Leaf x={52} y={112} r={46} L={26} W={4.4} />
          <Bloom x={44} y={56} s={1.25} r={-8} />
          <Bud x={74} y={29} r={24} s={0.95} />
        </g>
      </svg>
    )
  }
  return (
    <svg
      className={className}
      viewBox="0 0 120 140"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <style>{`.lily-mark-svg *{vector-effect:non-scaling-stroke}.lily-dot{fill:currentColor;stroke:none}.lily-petal{fill:var(--lily-fill,#FFFDF8)}`}</style>
      <g className="lily-mark-svg">
        {/* hastes */}
        <path d="M60 106 C58 86 52 70 44 54" />
        <path d="M60 106 C62 90 70 76 79 66" />
        <path d="M60 106 C62 78 72 48 86 26" />
        <path d="M60 106 C60 92 58 82 54 76" />
        {!simple && (
          <>
            <path d="M60 106 L56 134" />
            <path d="M60 106 L60 136" />
            <path d="M60 106 L64.5 134" />
          </>
        )}
        {/* folhas */}
        <Leaf x={55} y={78} r={-58} L={32} W={4.8} />
        <Leaf x={64} y={84} r={52} L={30} W={4.4} />
        <Leaf x={71} y={62} r={34} L={22} W={3.6} />
        {/* flores */}
        <Bloom x={43} y={50} s={1.22} r={-14} />
        <Bloom x={80} y={64} s={0.98} r={18} />
        <Bud x={86} y={27} r={22} s={0.95} />
        <Bud x={54} y={76} r={-40} s={0.6} />
        {/* laço */}
        {!simple && (
          <g>
            <path d="M60 106 C52 98 43 100 46 107 C48.5 112 56 109 60 106Z" />
            <path d="M60 106 C68 98 77 100 74 107 C71.5 112 64 109 60 106Z" />
            <path d="M60 106 Q55 115 49 122" />
            <path d="M60 106 Q66 114 72 120" />
          </g>
        )}
      </g>
    </svg>
  )
}
