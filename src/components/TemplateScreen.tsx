import { Suspense, lazy, useLayoutEffect, useRef } from 'react'
import { type InviteTemplate } from '../content/templates'
import { InviteCard } from './InviteCard'
import { PhoneFrame } from './PhoneFrame'
import './TemplateScreen.css'

const HeroInvite = lazy(() => import('./HeroInvite'))

/** largura em que o convite é montado; depois ele é reduzido para caber, sem mudar as proporções */
const WIDTH = 320

/**
 * Celular com o convite do modelo, para tocar, ver a abertura e rolar inteiro. É o
 * mesmo convite do celular da primeira tela, só que sem música. Modelos sem arte própria usam o cartão desenhado.
 */
export function TemplateScreen({ template, label, className = '' }: { template: InviteTemplate; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => el.style.setProperty('--fit', String(el.clientWidth / WIDTH || 1))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className={className} role="region" aria-label={label}>
      <PhoneFrame>
        {template.art ? (
          <div ref={box} className="tscreen">
            <div className="tscreen__in">
              <Suspense fallback={<InviteCard template={template} variant="screen" decorative />}>
                <HeroInvite template={template} />
              </Suspense>
            </div>
          </div>
        ) : (
          <InviteCard template={template} variant="screen" />
        )}
      </PhoneFrame>
    </div>
  )
}
