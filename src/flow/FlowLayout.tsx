import { useEffect, useRef, type ReactNode } from 'react'
import { ProgressSteps, type FlowStep } from './ProgressSteps'
import { ChevronLeft } from '../components/Icons'
import { translate } from '../i18n'
import './flow.css'

type Props = {
  step: FlowStep
  category?: string
  template?: string
  back?: { href: string; label: string }
  eyebrow?: string
  title: ReactNode
  lead?: ReactNode
  /** título da aba do navegador */
  docTitle: string
  children: ReactNode
}

/** Moldura comum das etapas: voltar, progresso, título e conteúdo */
export function FlowLayout({ step, category, template, back, eyebrow, title, lead, docTitle, children }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${docTitle} · Celebrio`
    // leva o foco ao título da nova etapa (leitores de tela anunciam a troca)
    headingRef.current?.focus({ preventScroll: true })
    return () => {
      document.title = translate('site.meta.title')
    }
  }, [docTitle])

  return (
    <section className="flow" aria-labelledby="flow-title">
      <div className="container">
        <div className="flow__top">
          {back ? (
            <a href={back.href} className="flow__back">
              <ChevronLeft />
              {back.label}
            </a>
          ) : (
            <span />
          )}
        </div>
        <ProgressSteps current={step} category={category} template={template} />
        <header className="flow__head">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 id="flow-title" className="flow__title" ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          {lead && <p className="section-lead flow__lead">{lead}</p>}
        </header>
        {children}
      </div>
    </section>
  )
}
