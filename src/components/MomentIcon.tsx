import type { MomentKind } from '../app/backend/types'

/** Ícones em traço fino para cada tipo de momento do programa (desenhados para a Celebrio) */
const paths: Record<MomentKind, string[]> = {
  // duas alianças
  ceremony: ['M9.5 14.5a4.5 4.5 0 1 1 0-.01', 'M19 14.5a4.5 4.5 0 1 1 0-.01', 'M9.3 7.8l1.2-2.3h-2.4z'],
  // duas taças brindando
  welcome: ['M7 4h5l-.6 5a2 2 0 0 1-3.8 0z', 'M9.5 11v7M7.5 18h4', 'M15 5h5l-.6 5a2 2 0 0 1-3.8 0z', 'M17.5 12v6M15.5 18h4', 'M12.5 3l1.2-1.5M14.5 3.6l1.6-.6'],
  // prato com talheres
  dinner: ['M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M3 5v4a1.5 1.5 0 0 0 3 0V5M4.5 5v14', 'M20.5 5c-1.5 1-2 3-2 5h2v9'],
  // bolo de dois andares
  cake: ['M6 19h12v-5H6z', 'M8 14v-4h8v4', 'M12 10V7', 'M12 5.5c.8-.6.8-1.5 0-2.5-.8 1-.8 1.9 0 2.5z', 'M6 16.5c2 1 4-1 6 0s4 1 6 0'],
  // nota musical e brilho
  party: ['M9 17V6l9-2v11', 'M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M16 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M4 5l.8 1.6L6.5 7.4l-1.7.8L4 10l-.8-1.8-1.7-.8 1.7-.8z'],
  // lua e estrela (despedida)
  farewell: ['M15 4a8 8 0 1 0 5 11 6.5 6.5 0 0 1-5-11z', 'M18.5 3.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z'],
  // estrela
  other: ['M12 3.5l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.8-4.9 2.8 1.1-5.3-4-3.7 5.4-.6z'],
}

export function MomentIcon({ kind, className }: { kind: MomentKind; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      {(paths[kind] ?? paths.other).map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}
