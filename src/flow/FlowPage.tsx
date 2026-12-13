import { findCategory } from '../content/events'
import { findTemplate } from '../content/templates'
import { paths, type Route } from '../lib/router'
import { CustomizePage } from './CustomizePage'
import { DetailPage } from './DetailPage'
import { EventsPage } from './EventsPage'
import { FlowLayout } from './FlowLayout'
import { ModelsPage } from './ModelsPage'

/** Escolhe a etapa do fluxo a partir da rota */
export function FlowPage({ route }: { route: Extract<Route, { name: 'events' | 'models' | 'detail' | 'customize' }> }) {
  if (route.name === 'events') return <EventsPage />

  const category = findCategory(route.category)
  if (!category) return <NotFound />

  if (route.name === 'models') return <ModelsPage key={category.id} category={category} initialStyle={route.style} />

  const template = findTemplate(route.template)
  if (!template || template.category !== category.id) return <NotFound category={category.id} />

  if (route.name === 'customize') return <CustomizePage category={category} template={template} />
  return <DetailPage category={category} template={template} />
}

function NotFound({ category }: { category?: string }) {
  return (
    <FlowLayout
      step={category ? 1 : 0}
      category={category}
      title="Não encontramos esta página"
      lead="O endereço pode ter mudado. Vamos encontrar o convite perfeito para sua celebração?"
      docTitle="Página não encontrada"
    >
      <div className="flow__empty">
        <a href={category ? paths.models(category) : paths.events()} className="btn btn--primary">
          {category ? 'Ver os modelos desta categoria' : 'Escolher o tipo de evento'}
        </a>
      </div>
    </FlowLayout>
  )
}
