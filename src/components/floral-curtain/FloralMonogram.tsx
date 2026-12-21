/**
 * Monograma original: medalhão de papel marfim com filete duplo dourado,
 * dois raminhos de folhas de glicínia em traço fino e as iniciais em
 * caligrafia (Allura).
 */
export function FloralMonogram({ initials: given = ['A', 'L'], text, label }: { initials?: [string, string]; text?: string; label?: string }) {
  // "H & R" vira o monograma de iniciais; qualquer outro texto é escrito em até três linhas
  const pair = text === undefined ? null : /^(\S) & (\S)$/u.exec(text)
  const initials: [string, string] = pair ? [pair[1], pair[2]] : given
  const lines = text !== undefined && !pair ? splitLines(text) : null
  const size = lines ? Math.min(lines.length > 1 ? 40 : 52, 330 / Math.max(...lines.map((l) => l.length), 1)) : 0
  // folíolos de uma folha pinada (glicínia), desenhados em traço dourado
  const leaflets = (side: 1 | -1) =>
    Array.from({ length: 5 }, (_, i) => {
      const t = i / 4
      const x = 100 + side * (12 + t * 34)
      const y = 166 - t * 10 - Math.sin(t * Math.PI) * 4
      const a = side * (28 + t * 18)
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 0 C 3 -3 3 -9 0 -12 C -3 -9 -3 -3 0 0 Z" />
          <path d="M0 0 C 3 3 3 9 0 12 C -3 9 -3 3 0 0 Z" />
        </g>
      )
    })
  return (
    <svg className="ifc-monogram" viewBox="0 0 200 200" role="img" aria-label={label ?? text ?? `${initials[0]} & ${initials[1]}`}>
      <defs>
        <radialGradient id="ifc-paper" cx="42%" cy="34%" r="76%">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="0.68" stopColor="#faf3e6" />
          <stop offset="1" stopColor="#efe2cb" />
        </radialGradient>
        <linearGradient id="ifc-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cdb083" />
          <stop offset="0.5" stopColor="#a8875a" />
          <stop offset="1" stopColor="#d6bd92" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="84" fill="url(#ifc-paper)" />
      <circle cx="100" cy="100" r="78" fill="none" stroke="url(#ifc-gold)" strokeWidth="1.1" />
      <circle cx="100" cy="100" r="74.5" fill="none" stroke="url(#ifc-gold)" strokeWidth="0.5" />
      <g fill="none" stroke="url(#ifc-gold)" strokeWidth="0.7" strokeLinejoin="round">
        <path d="M54 162 Q100 148 146 162" />
        {leaflets(1)}
        {leaflets(-1)}
      </g>
      {lines ? (
        lines.map((l, i) => (
          <text key={i} x="100" y={96 + size * 0.3 + (i - (lines.length - 1) / 2) * size * 0.95} className="ifc-monogram__letter" style={{ fontSize: size }} textAnchor="middle">
            {l}
          </text>
        ))
      ) : (
        <>
          <text x="64" y="112" className="ifc-monogram__letter" textAnchor="middle">
            {initials[0]}
          </text>
          <text x="103" y="97" className="ifc-monogram__amp" textAnchor="middle">
            &amp;
          </text>
          <text x="138" y="130" className="ifc-monogram__letter" textAnchor="middle">
            {initials[1]}
          </text>
        </>
      )}
    </svg>
  )
}

/** quebra em até três linhas; "Ana & Bruno" fica com o & no meio */
function splitLines(text: string) {
  const parts = text.split(/\s+/).filter(Boolean)
  const amp = parts.indexOf('&')
  if (amp > 0 && amp < parts.length - 1) return [parts.slice(0, amp).join(' '), '&', parts.slice(amp + 1).join(' ')]
  const max = Math.max(10, Math.ceil(text.length / 3) + 2)
  const lines: string[] = []
  for (const w of parts) {
    const last = lines[lines.length - 1]
    if (last && (last.length + 1 + w.length <= max || lines.length === 3)) lines[lines.length - 1] = `${last} ${w}`
    else lines.push(w)
  }
  return lines
}
