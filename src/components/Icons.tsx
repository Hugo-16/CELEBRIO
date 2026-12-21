/** Ícones de traço fino, desenhados para combinar com o buquê */
const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const ArrowRight = () => (
  <svg {...base}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)
export const Close = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const Menu = () => (
  <svg {...base}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)
export const ChevronLeft = () => (
  <svg {...base}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
export const ChevronRight = () => (
  <svg {...base}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)
export const Plus = () => (
  <svg {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const Check = () => (
  <svg {...base}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
export const Replay = () => (
  <svg {...base}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />
  </svg>
)
/* Passos */
export const IconPaper = () => (
  <svg {...base} viewBox="0 0 48 48" width={48} height={48} strokeWidth={1.2}>
    <rect x="10" y="7" width="24" height="32" rx="1.5" />
    <rect x="15" y="11" width="24" height="32" rx="1.5" fill="var(--paper)" />
    <path d="M22 21c1.5-3 5-4 5-4s1.5 3.5-1 6c-1.6 1.6-4 2-4 2" />
    <path d="M27 17c-1 6-4 11-5 16" />
    <path d="M21 36h12" />
  </svg>
)
export const IconPen = () => (
  <svg {...base} viewBox="0 0 48 48" width={48} height={48} strokeWidth={1.2}>
    <path d="M32 8l8 8-19 19-10 2 2-10z" />
    <path d="M28 12l8 8" />
    <path d="M13 27l8 8" />
    <path d="M8 42c6-2 10 1 16-1" />
  </svg>
)
export const IconShare = () => (
  <svg {...base} viewBox="0 0 48 48" width={48} height={48} strokeWidth={1.2}>
    <path d="M6 14l36-6-8 32-10-12z" />
    <path d="M42 8 24 28" />
    <path d="M24 28l-2 10 6-6" />
  </svg>
)
