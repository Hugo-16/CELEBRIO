import { copy } from '../content/copy'
import { paths } from '../lib/router'
import { EventGrid } from '../components/EventGrid'
import { FlowLayout } from './FlowLayout'

/** Etapa 1: escolha do tipo de evento */
export function EventsPage() {
  return (
    <FlowLayout
      step={0}
      back={{ href: paths.home(), label: 'Voltar ao início' }}
      eyebrow={copy.events.eyebrow}
      title={copy.events.title}
      lead={copy.events.lead}
      docTitle="Escolha seu evento"
    >
      <p className="flow__welcome">
        <span className="script">{copy.events.invite}</span>
      </p>
      <EventGrid headingLevel={2} />
    </FlowLayout>
  )
}
