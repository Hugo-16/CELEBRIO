import { findCategory } from '../content/events'
import { findReadyTemplate } from '../content/templates'
import { useT } from '../i18n'
import { paths, type Route } from '../lib/router'
import { DetailPage } from './DetailPage'
import { EventsPage } from './EventsPage'
import { FlowLayout } from './FlowLayout'
import { ModelsPage } from './ModelsPage'

/**
 * Escolhe a etapa do fluxo a partir da rota. A etapa 4 (personalização) é o
 * assistente de criação em #/criar, renderizado direto pelo App.
 */
export function FlowPage({ route }: { route: Extract<Route, { name: 'events' | 'models' | 'detail' }> }) {
  if (route.name === 'events') return <EventsPage />

  const category = findCategory(route.category)
  if (!category) return <NotFound />

  if (route.name === 'models') return <ModelsPage key={category.id} category={category} initialStyle={route.style} />

  const template = findReadyTemplate(route.template)
  if (!template || template.category !== category.id) return <NotFound category={category.id} />

  return <DetailPage category={category} template={template} />
}

function NotFound({ category }: { category?: string }) {
  const t = useT()
  return (
    <FlowLayout
      step={category ? 1 : 0}
      category={category}
      title={t('site.flow.notFound.title')}
      lead={t('site.flow.notFound.lead')}
      docTitle={t('site.flow.notFound.docTitle')}
    >
      <div className="flow__empty">
        <a href={category ? paths.models(category) : paths.events()} className="btn btn--primary">
          {category ? t('site.flow.notFound.toModels') : t('site.flow.notFound.toEvents')}
        </a>
      </div>
    </FlowLayout>
  )
}
