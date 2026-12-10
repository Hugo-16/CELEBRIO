import { paths } from '../lib/router'

export type FlowStep = 0 | 1 | 2 | 3

type Props = {
  current: FlowStep
  category?: string
  template?: string
}

const labels = ['Evento', 'Modelo', 'Detalhes', 'Personalização']

/** Indicador de etapas. Etapas já concluídas viram links para voltar. */
export function ProgressSteps({ current, category, template }: Props) {
  const hrefFor = (i: number) => {
    if (i === 0) return paths.events()
    if (i === 1 && category) return paths.models(category)
    if (i === 2 && category && template) return paths.detail(category, template)
    return undefined
  }

  return (
    <nav className="steps" aria-label="Etapas da escolha do convite">
      <ol>
        {labels.map((label, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'todo'
          const href = state === 'done' ? hrefFor(i) : undefined
          const content = (
            <>
              <span className="steps__dot" aria-hidden="true">
                {state === 'done' ? (
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className="steps__label">
                <span className="visually-hidden">
                  Etapa {i + 1} de {labels.length}:{' '}
                </span>
                {label}
                {state === 'done' && <span className="visually-hidden"> (concluída)</span>}
              </span>
            </>
          )
          return (
            <li key={label} className={`steps__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              {href ? (
                <a href={href} className="steps__link">
                  {content}
                </a>
              ) : (
                <span className="steps__link">{content}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
