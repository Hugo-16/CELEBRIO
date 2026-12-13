import { paths } from '../lib/router'
import { useT } from '../i18n'

export type FlowStep = 0 | 1 | 2 | 3

type Props = {
  current: FlowStep
  category?: string
  template?: string
}

const steps = ['event', 'model', 'details', 'personalize'] as const

/** Indicador de etapas. Etapas já concluídas viram links para voltar. */
export function ProgressSteps({ current, category, template }: Props) {
  const t = useT()
  const hrefFor = (i: number) => {
    if (i === 0) return paths.events()
    if (i === 1 && category) return paths.models(category)
    if (i === 2 && category && template) return paths.detail(category, template)
    return undefined
  }

  return (
    <nav className="steps" aria-label={t('site.flow.steps.nav')}>
      <ol>
        {steps.map((id, i) => {
          const label = t(`site.flow.steps.${id}`)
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
                <span className="visually-hidden">{t('site.flow.steps.stepOf', { n: i + 1, total: steps.length })} </span>
                {label}
                {state === 'done' && <span className="visually-hidden"> {t('site.flow.steps.done')}</span>}
              </span>
            </>
          )
          return (
            <li key={id} className={`steps__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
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
