import { useT } from '../../i18n'
import { paths, type PanelSection } from '../../lib/router'
import type { PanelCtx } from './PanelLayout'
import { DeleteInvite } from './DeleteInvite'

/**
 * Início do painel: só o próximo passo (publicar → enviar → acompanhar) e os
 * números que importam. O resto está a um toque no menu.
 */
export function Dashboard({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite, guests } = ctx

  const steps: { key: 'publish' | 'send' | 'rsvp'; to: PanelSection; done: boolean }[] = [
    { key: 'publish', to: 'pagamento', done: invite.paid },
    { key: 'send', to: invite.paid ? 'pagamento' : 'convidados', done: guests.length > 0 || invite.openLink },
    { key: 'rsvp', to: 'confirmacoes', done: guests.some((g) => g.response) },
  ]
  const next = steps.find((s) => !s.done)

  const people = guests.reduce((n, g) => n + g.people.length, 0)
  const yes = guests.reduce((n, g) => n + (g.response?.people.filter((p) => p.attending).length ?? 0), 0)
  const waiting = guests.filter((g) => !g.response).length

  return (
    <div className="dash">
      <h1 className="pnl__h1">{t('panel.dash.title')}</h1>

      {next ? (
        <a href={paths.panel(invite.id, next.to)} className="dash__next">
          <span className="dash__eyebrow">{t('panel.dash.next')}</span>
          <strong>{t(`panel.dash.steps.${next.key}.title`)}</strong>
          <span>{t(`panel.dash.steps.${next.key}.text`)}</span>
        </a>
      ) : null}

      <ol className="dash__mini" aria-label={t('panel.dash.progress', { done: steps.filter((s) => s.done).length, total: steps.length })}>
        {steps.map((s, i) => (
          <li key={s.key} className={s.done ? 'is-done' : next === s ? 'is-next' : ''}>
            <span aria-hidden="true">{s.done ? '✓' : i + 1}</span> {t(`panel.dash.steps.${s.key}.title`)}
          </li>
        ))}
      </ol>

      <dl className="dash__stats">
        <div>
          <dt>{t('panel.dash.stats.people')}</dt>
          <dd>{people}</dd>
        </div>
        <div>
          <dt>{t('panel.dash.stats.yes')}</dt>
          <dd>{yes}</dd>
        </div>
        <div>
          <dt>{t('panel.dash.stats.waiting')}</dt>
          <dd>{waiting}</dd>
        </div>
      </dl>

      <div className="dash__links">
        <a href={paths.preview(invite.id)} target="_blank" rel="noopener" className="btn btn--small">
          {t('panel.dash.view')}
        </a>
        <a href={paths.panel(invite.id, 'convite')} className="btn btn--small">
          {t('panel.dash.edit')}
        </a>
      </div>

      <DeleteInvite ctx={ctx} />
    </div>
  )
}
