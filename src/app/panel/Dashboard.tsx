import { formatDate, useLang, useT } from '../../i18n'
import { paths, type PanelSection } from '../../lib/router'
import { LilyDivider } from '../../components/Ornaments'
import { InviteView } from '../invite/InviteView'
import { usesRsvp } from '../rsvpAddon'
import { LivePhone } from '../ui'
import type { PanelCtx } from './PanelLayout'
import { DeleteInvite } from './DeleteInvite'

/** dias inteiros até a data do evento (negativo = já passou) */
function daysUntil(iso: string) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  const today = new Date()
  const a = Date.UTC(y, m - 1, d)
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((a - b) / 86_400_000)
}

/**
 * Início do painel: o convite em destaque (nomes, data, contagem), o próximo
 * passo (publicar → enviar → acompanhar), os números que importam e, no
 * computador, o convite no celular ao lado.
 */
export function Dashboard({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { lang } = useLang()
  const { invite, guests } = ctx
  const c = invite.content
  const rsvp = usesRsvp(invite)

  const steps: { key: 'publish' | 'send' | 'rsvp'; to: PanelSection; done: boolean }[] = [
    { key: 'publish', to: 'pagamento', done: invite.paid },
    { key: 'send', to: invite.paid ? 'pagamento' : 'convidados', done: guests.length > 0 || invite.openLink },
    // só quem usa a confirmação da Celebrio acompanha respostas
    ...(rsvp ? [{ key: 'rsvp' as const, to: 'confirmacoes' as const, done: guests.some((g) => g.response) }] : []),
  ]
  const next = steps.find((s) => !s.done)

  const people = guests.reduce((n, g) => n + g.people.length, 0)
  const yes = guests.reduce((n, g) => n + (g.response?.people.filter((p) => p.attending).length ?? 0), 0)
  const waiting = guests.filter((g) => !g.response).length

  const days = daysUntil(c.date)
  const when = days === null ? '' : days > 1 ? t('panel.dash.when.days', { n: days }) : days === 1 ? t('panel.dash.when.day') : days === 0 ? t('panel.dash.when.today') : t('panel.dash.when.past')
  const names = c.names.filter(Boolean)

  return (
    <div className="dash dash--wide">
      <div className="dash__main">
        <header className="dash__hero">
          <p className="dash__eyebrow">{t('panel.dash.title')}</p>
          <h1 className="dash__names">{names.join(' & ') || t('panel.dash.title')}</h1>
          <LilyDivider className="dash__lily" />
          <p className="dash__date">{[formatDate(c.date, lang), c.city].filter(Boolean).join(' · ')}</p>
          {when && <p className="dash__when">{when}</p>}
        </header>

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
          {rsvp ? (
            <>
              <div>
                <dt>{t('panel.dash.stats.yes')}</dt>
                <dd>{yes}</dd>
              </div>
              <div>
                <dt>{t('panel.dash.stats.waiting')}</dt>
                <dd>{waiting}</dd>
              </div>
            </>
          ) : (
            <div>
              <dt>{t('panel.dash.stats.sent')}</dt>
              <dd>{guests.filter((g) => g.sentAt).length}</dd>
            </div>
          )}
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

      <aside className="dash__phone" inert>
        <LivePhone>
          <InviteView invite={invite} guest={null} lang={invite.baseLang} onLangChange={() => {}} mode="editor" />
        </LivePhone>
      </aside>
    </div>
  )
}
