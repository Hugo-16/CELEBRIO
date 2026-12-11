import type { CSSProperties } from 'react'
import type { EventCategory } from '../content/events'
import { styleSummary, themes, type InviteTemplate } from '../content/templates'
import { siteConfig } from '../config/site'
import { paths } from '../lib/router'
import { emailLinkFor, nextStepFor, upcomingFeatures, whatsappLinkFor } from '../lib/platform'
import { InviteCard } from '../components/InviteCard'
import { ArrowRight } from '../components/Icons'
import { Price } from '../components/Price'
import { FlowLayout } from './FlowLayout'

type Props = { category: EventCategory; template: InviteTemplate }

/**
 * Etapa 4: personalização e contratação.
 * Enquanto os serviços não estão ligados (config/site.ts → platform), mostra
 * um aviso claro de "em breve" e os contatos configurados. Quando houver
 * integração, o botão principal leva o cliente para ela com o modelo escolhido.
 */
export function CustomizePage({ category, template: t }: Props) {
  const next = nextStepFor(t)
  const whatsapp = whatsappLinkFor(t, category.name)
  const email = emailLinkFor(t, category.name)
  const follow = siteConfig.launchSignupUrl

  return (
    <FlowLayout
      step={3}
      category={category.id}
      template={t.id}
      back={{ href: paths.detail(category.id, t.id), label: `Voltar ao modelo ${t.name}` }}
      eyebrow="Personalização e contratação"
      title={
        <>
          Ficamos muito felizes em <span className="script flow__script">fazer parte desse momento!</span>
        </>
      }
      lead={`Você escolheu o modelo ${t.name} para ${category.phrase}. Agora é hora de deixar o convite com a sua cara.`}
      docTitle={`Personalizar ${t.name}`}
    >
      <div className="custom">
        <aside className="custom__summary" aria-label="Modelo escolhido">
          <div className="custom__stage" style={{ '--backdrop': themes[t.theme].backdrop } as CSSProperties}>
            <InviteCard template={t} decorative />
          </div>
          <div className="custom__meta">
            <p className="gcard__style">{styleSummary(t)}</p>
            <p className="custom__name">{t.name}</p>
            <p className="custom__cat">{category.name}</p>
            <Price className="custom__price" />
            <a href={paths.models(category.id)} className="custom__change">
              Trocar de modelo
            </a>
          </div>
        </aside>

        <div className="custom__main">
          {next.kind === 'coming-soon' ? (
            <div className="custom__notice" role="status">
              <span className="badge badge--soon">Em breve</span>
              <h2 className="custom__title">Estamos preparando esta etapa com todo o carinho</h2>
              <p>
                A personalização online, a contratação e a confirmação de presença ainda não estão disponíveis. Seu
                modelo ficou guardado neste navegador para quando a próxima etapa estiver pronta.
              </p>
              {(whatsapp || email) && <p>Enquanto isso, fale com a gente sobre o modelo {t.name}:</p>}
            </div>
          ) : (
            <div className="custom__notice">
              <h2 className="custom__title">Tudo pronto para personalizar o seu convite</h2>
              <p>Você vai seguir para a próxima etapa com o modelo {t.name} já selecionado.</p>
            </div>
          )}

          <div className="custom__actions">
            {next.kind !== 'coming-soon' && (
              <a href={next.url} className="btn btn--primary">
                {next.kind === 'personalization' ? 'Personalizar meu convite' : 'Contratar este modelo'}
                <ArrowRight />
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp} className="btn btn--primary" target="_blank" rel="noopener noreferrer">
                Falar pelo WhatsApp
              </a>
            )}
            {email && (
              <a href={email} className="btn">
                Enviar um e-mail
              </a>
            )}
            {follow && (
              <a href={follow} className="btn" target="_blank" rel="noopener noreferrer">
                Quero ser avisado no lançamento
              </a>
            )}
            <a href={paths.events()} className="btn">
              Ver outros eventos
            </a>
          </div>

          <h2 className="detail__subtitle">Próximos passos na Celebrio</h2>
          <ol className="custom__next">
            {upcomingFeatures.map((f, i) => (
              <li key={f.key}>
                <span className="custom__num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong>{f.title}</strong>
                  {!f.live() && <span className="badge badge--soon">Em breve</span>}
                  <span className="custom__ftext">{f.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </FlowLayout>
  )
}
