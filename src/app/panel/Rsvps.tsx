import { useT, formatDate } from '../../i18n'
import { ageBandsOf } from '../rsvpOptions'
import type { ExtraAnswers } from '../backend'
import { formatRsvpPrice } from '../../lib/price'
import { paths } from '../../lib/router'
import { usesRsvp } from '../rsvpAddon'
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
  // faixas do convite + as que já vieram em respostas (se o casal trocou depois)
  const bandList = [...new Set([...ageBandsOf(invite.content), ...yes.filter((p) => p.kid && p.ageBand).map((p) => p.ageBand)])]
  const bands = bandList.map((b) => [b, yes.filter((p) => p.kid && p.ageBand === b).length] as const)
  const kidsNoAge = yes.filter((p) => p.kid && !p.ageBand).length
  // menu: quantos de cada prato e quem ainda não escolheu
  const courses = invite.content.rsvp.menu.filter((m) => m.name.trim() && m.options.some((o) => o.trim()))
  const menuCounts = courses.map((m) => ({ course: m, counts: m.options.filter((o) => o.trim()).map((o) => [o, yes.filter((p) => p.menu?.[m.id] === o).length] as const) }))
  const menuMissing = courses.length ? yes.filter((p) => courses.some((m) => !p.menu?.[m.id])) : []
  const custom = invite.content.rsvp.custom.filter((x) => x.label.trim())
  const q = invite.content.rsvp.questions
  const extraCols: [string, (a: ExtraAnswers) => string][] = [
    ...(q.transport !== 'off' ? [[t('rsvps.col.transport'), (a: ExtraAnswers) => (a.transport === 'yes' ? t('common.yes') : a.transport === 'no' ? t('common.no') : '')] as [string, (a: ExtraAnswers) => string]] : []),
    ...(q.travel !== 'off'
      ? ([
          [t('rsvps.col.arrival'), (a: ExtraAnswers) => (a.arrival ? formatDate(a.arrival, undefined, { dateStyle: 'short' }) : '')],
          [t('rsvps.col.departure'), (a: ExtraAnswers) => (a.departure ? formatDate(a.departure, undefined, { dateStyle: 'short' }) : '')],
        ] as [string, (a: ExtraAnswers) => string][])
      : []),
    ...(q.stay !== 'off' ? [[t('rsvps.col.stay'), (a: ExtraAnswers) => a.stay?.trim() ?? ''] as [string, (a: ExtraAnswers) => string]] : []),
    ...(q.booking !== 'off' ? [[t('rsvps.col.booking'), (a: ExtraAnswers) => a.booking ?? ''] as [string, (a: ExtraAnswers) => string]] : []),
    ...custom.map((x) => [x.label, (a: ExtraAnswers) => a.custom?.[x.id] ?? ''] as [string, (a: ExtraAnswers) => string]),
  ]
  const answersOf = (r: { answers?: ExtraAnswers; transport: boolean }): ExtraAnswers => r.answers ?? (r.transport ? { transport: 'yes' } : {})
  const messages = answered.filter((g) => g.response!.message.trim())
  const title = invite.content.names.filter(Boolean).join(' & ')

  // sem o adicional não chega resposta nenhuma: explica e mostra como ativar
  if (!usesRsvp(invite) && !answered.length) return <RsvpGate ctx={ctx} />

  const rows = () => [
    [t('rsvps.col.group'), t('rsvps.col.name'), t('rsvps.col.answer'), t('rsvps.col.kid'), t('rsvps.col.diets'), t('rsvps.col.notes'), ...courses.map((m) => m.name), ...extraCols.map(([h]) => h), t('rsvps.col.date')],
    ...answered.flatMap((g) =>
      g.response!.people.map((p) => [
        g.label,
        p.name,
        p.attending ? t('common.yes') : t('common.no'),
        p.kid ? p.ageBand || t('common.yes') : '',
        p.diets.map((d) => t(`diets.${d}`)).join(', '),
        p.notes,
        ...courses.map((m) => p.menu?.[m.id] ?? ''),
        ...extraCols.map(([, f]) => f(answersOf(g.response!))),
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

      {courses.length > 0 && (
        <div className="pg__card">
          <h2 className="pg__h2">{t('rsvps.menu')}</h2>
          {menuCounts.map(({ course, counts }) => (
            <div key={course.id} className="pg__menu">
              <h3>{course.name}</h3>
              <div className="pg__stats pg__stats--small">
                {counts.map(([o, n]) => (
                  <Stat key={o} label={o} value={n} />
                ))}
              </div>
            </div>
          ))}
          <p className="pg__lead">
            {menuMissing.length ? t('rsvps.menuMissing', { names: menuMissing.map((p) => p.name).join(', ') }) : t('rsvps.menuDone')}
          </p>
        </div>
      )}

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
                <td className="pg__msg">
                  {g.response?.message}
                  {g.response &&
                    extraCols
                      .map(([h, f]) => [h, f(answersOf(g.response!))] as const)
                      .filter(([, v]) => v)
                      .map(([h, v]) => (
                        <small key={h} className="pg__extra">
                          {h}: {v}
                        </small>
                      ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function RsvpGate({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite } = ctx
  const external = invite.content.rsvp.mode === 'link'
  const price = formatRsvpPrice()
  return (
    <div className="pg">
      <h1 className="pnl__h1">{t('panel.nav.confirmacoes')}</h1>
      <div className="pg__card rsvp-gate">
        <h2 className="pg__h2">{t(external ? 'rsvpAddon.gate.linkTitle' : invite.rsvpPaid ? 'rsvpAddon.gate.offTitle' : 'rsvpAddon.gate.title')}</h2>
        <p>{external ? t('rsvpAddon.gate.linkText') : invite.rsvpPaid ? t('rsvpAddon.gate.offText') : t('rsvpAddon.gate.text', { price })}</p>
        <div className="share__actions">
          {!invite.rsvpPaid && (
            <a href={paths.panel(invite.id, 'pagamento')} className="btn btn--primary">
              {t('rsvpAddon.cta', { price })}
            </a>
          )}
          <a href={paths.panel(invite.id, 'convite')} className="btn">
            {t('rsvpAddon.gate.edit')}
          </a>
        </div>
      </div>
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
