/**
 * Monograma original: medalhão de papel com filete duplo dourado, uma coroa
 * de pequenas pérolas em volta e as iniciais em caligrafia (Allura).
 */
export function PearlMonogram({ initials = ['A', 'L'], label }: { initials?: [string, string]; label?: string }) {
  const beads = Array.from({ length: 44 }, (_, i) => {
    const a = (i / 44) * Math.PI * 2
    return { x: 100 + Math.cos(a) * 88, y: 100 + Math.sin(a) * 88, r: i % 2 ? 2.1 : 2.6 }
  })
  return (
    <svg className="ipc-monogram" viewBox="0 0 200 200" role="img" aria-label={label ?? `${initials[0]} & ${initials[1]}`}>
      <defs>
        <radialGradient id="ipc-paper" cx="42%" cy="36%" r="75%">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="0.7" stopColor="#f9efdf" />
          <stop offset="1" stopColor="#eedcc0" />
        </radialGradient>
        <radialGradient id="ipc-bead" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#f4eadb" />
          <stop offset="1" stopColor="#c8b394" />
        </radialGradient>
        <linearGradient id="ipc-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cdb083" />
          <stop offset="0.5" stopColor="#a8875a" />
          <stop offset="1" stopColor="#d6bd92" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="82" fill="url(#ipc-paper)" />
      <circle cx="100" cy="100" r="76" fill="none" stroke="url(#ipc-gold)" strokeWidth="1.1" />
      <circle cx="100" cy="100" r="72.5" fill="none" stroke="url(#ipc-gold)" strokeWidth="0.5" />
      {beads.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="url(#ipc-bead)" />
      ))}
      {/* raminho delicado em cima e embaixo */}
      <g fill="none" stroke="url(#ipc-gold)" strokeWidth="0.8" strokeLinecap="round">
        <path d="M78 52 Q100 44 122 52" />
        <path d="M78 148 Q100 156 122 148" />
      </g>
      <circle cx="100" cy="43" r="3.2" fill="url(#ipc-bead)" />
      <circle cx="100" cy="157" r="3.2" fill="url(#ipc-bead)" />
      <text x="64" y="114" className="ipc-monogram__letter" textAnchor="middle">
        {initials[0]}
      </text>
      <text x="104" y="99" className="ipc-monogram__amp" textAnchor="middle">
        &amp;
      </text>
      <text x="138" y="132" className="ipc-monogram__letter" textAnchor="middle">
        {initials[1]}
      </text>
    </svg>
  )
}
