import { paths } from '../lib/router'
import { useT } from '../i18n'
import { EventGrid } from '../components/EventGrid'
import { FlowLayout } from './FlowLayout'

/** Etapa 1: escolha do tipo de evento */
export function EventsPage() {
  const t = useT()
  return (
    <FlowLayout
      step={0}
      back={{ href: paths.home(), label: t('site.flow.events.back') }}
      eyebrow={t('site.events.eyebrow')}
      title={t('site.events.title')}
      lead={t('site.events.lead')}
      docTitle={t('site.flow.events.docTitle')}
    >
      <p className="flow__welcome">
        <span className="script">{t('site.events.invite')}</span>
      </p>
      <EventGrid headingLevel={2} />
    </FlowLayout>
  )
}
