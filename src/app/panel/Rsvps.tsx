import { useT, formatDate } from '../../i18n'
import { AGE_BANDS } from '../invite/RsvpForm'
import type { PanelCtx } from './PanelLayout'
import { csv, download, esc, printHtml } from './exportFile'

/** Confirmações em tempo real, totais para o buffet e exportações */
export function Rsvps({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { guests, invite } = ctx
  const answered = guests.filter((g) => g.response)
  const people = answered.flatMap((g) => g.response!.people.map((p) => ({ ...p, group: g.label })))
  const yes = people.filter((p) => p.attending)
  const no = people.filter((p) => p.attending === false)
  const pendingPeople = guests.filter((g) => !g.response).reduce((n, g) => n + g.people.length, 0)
  const adults = yes.filter((p) => !p.kid).length
  const bands = AGE_BANDS.map((b) => [b, yes.filter((p) => p.kid && p.ageBand === b).length] as const)
  const kidsNoAge = yes.filter((p) => p.kid && !p.ageBand).length
  const messages = answered.filter((g) => g.response!.message.trim())
  const title = invite.content.names.filter(Boolean).join(' & ')

  const rows = () => [
    [t('rsvps.col.group'), t('rsvps.col.name'), t('rsvps.col.answer'), t('rsvps.col.kid'), t('rsvps.col.diets'), t('rsvps.col.notes'), t('rsvps.col.date')],
    ...answered.flatMap((g) =>
      g.response!.people.map((p) => [
        g.label,
        p.name,
        p.attending ? t('common.yes') : t('common.no'),
        p.kid ? p.ageBand || t('common.yes') : '',
        p.diets.map((d) => t(`diets.${d}`)).join(', '),
        p.notes,
        formatDate(g.response!.at, undefined, { dateStyle: 'short' }),
      ]),
    ),
  ]

  return (
    <div className="pg">
      <div className="pg__head">
        <div>
          <h1 className="pnl__h1">{t('panel.nav.confirmacoes')}</h1>
          <p className="pg__lead">{t('rsvps.lead')}</p>
        </div>
        <div className="pg__btns">
          <button type="button" className="btn btn--small" onClick={() => download(`confirmacoes-${invite.slug}.csv`, csv(rows()))}>
            {t('rsvps.csv')}
          </button>
          <button
            type="button"
            className="btn btn--small"
            onClick={() =>
              printHtml(
                title,
                `<h1>${esc(title)} · ${esc(t('panel.nav.confirmacoes'))}</h1><table>${rows()
                  .map((r, i) => `<tr>${r.map((c) => (i ? `<td>${esc(String(c))}</td>` : `<th>${esc(String(c))}</th>`)).join('')}</tr>`)
                  .join('')}</table>`,
              )
            }
          >
            {t('rsvps.pdf')}
          </button>
          <button
            type="button"
            className="btn btn--small"
            disabled={!messages.length}
            onClick={() =>
              printHtml(
                title,
                `<h1>${esc(t('rsvps.messagesTitle', { names: title }))}</h1>${messages
                  .map((g) => `<div class="msg"><p>${esc(g.response!.message)}</p><small>${esc(g.label)}</small></div>`)
                  .join('')}`,
              )
            }
          >
            {t('rsvps.messages')}
          </button>
        </div>
      </div>

      <div className="pg__stats">
        <Stat label={t('rsvps.answers')} value={`${answered.length}/${guests.length}`} />
        <Stat label={t('rsvps.yes')} value={yes.length} tone="yes" />
        <Stat label={t('rsvps.no')} value={no.length} tone="no" />
        <Stat label={t('rsvps.pending')} value={pendingPeople} />
      </div>

      <div className="pg__card">
        <h2 className="pg__h2">{t('rsvps.catering')}</h2>
        <div className="pg__stats pg__stats--small">
          <Stat label={t('rsvps.adults')} value={adults} />
          {bands.map(([b, n]) => (
            <Stat key={b} label={t('invite.rsvp.years', { band: b })} value={n} />
          ))}
          {kidsNoAge > 0 && <Stat label={t('rsvps.kidsNoAge')} value={kidsNoAge} />}
          <Stat label={t('rsvps.total')} value={yes.length} tone="yes" />
        </div>
        {yes.some((p) => p.diets.length || p.notes) && (
          <ul className="pg__diets">
            {yes
              .filter((p) => p.diets.length || p.notes)
              .map((p, i) => (
                <li key={i}>
                  <strong>{p.name}</strong>: {[...p.diets.map((d) => t(`diets.${d}`)), p.notes].filter(Boolean).join(' · ')}
                </li>
              ))}
          </ul>
        )}
      </div>

      {!guests.length ? (
        <p className="pg__empty">{t('rsvps.empty')}</p>
      ) : (
        <table className="pg__table">
          <thead>
            <tr>
              <th>{t('rsvps.col.group')}</th>
              <th>{t('rsvps.col.answer')}</th>
              <th>{t('rsvps.col.message')}</th>
            </tr>
          </thead>
          <tbody>
            {guests.map((g) => (
              <tr key={g.id}>
                <td>
                  <strong>{g.label || g.people.map((p) => p.name).join(', ')}</strong>
                </td>
                <td>
                  {!g.response ? (
                    <span className="pg__st pg__st--wait">{t('guests.pending')}</span>
                  ) : (
                    g.response.people.map((p, i) => (
                      <div key={i}>
                        <span className={`pg__st ${p.attending ? 'pg__st--yes' : 'pg__st--no'}`}>{p.attending ? '✓' : '✕'}</span> {p.name}
                        {p.kid && <small> · {p.ageBand ? t('invite.rsvp.years', { band: p.ageBand }) : t('guests.kid')}</small>}
                      </div>
                    ))
                  )}
                </td>
                <td className="pg__msg">{g.response?.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: 'yes' | 'no' }) {
  return (
    <div className={`stat ${tone ? `stat--${tone}` : ''}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
