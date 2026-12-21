import { useState } from 'react'
import { useT } from '../../i18n'
import { backend, type Guest, type Table } from '../backend'
import { usesRsvp } from '../rsvpAddon'
import { Toggle } from '../ui'
import type { PanelCtx } from './PanelLayout'
import { esc, printHtml } from './exportFile'

const seatsOf = (g: Guest) => (g.response ? g.response.people.filter((p) => p.attending).length : g.people.length + (g.plusOne ? 1 : 0))

/** Disposição das mesas: arrastar e soltar (ou escolher na lista, no celular) */
export function Tables({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite, guests } = ctx
  const [includePending, setIncludePending] = useState(!usesRsvp(invite)) // sem confirmação, ninguém responde: distribui a lista toda
  const [dragging, setDragging] = useState<string | null>(null)
  const tables = invite.tables

  const eligible = guests.filter((g) => (g.response ? g.response.people.some((p) => p.attending) : includePending))
  const unassigned = eligible.filter((g) => !g.tableId || !tables.some((tb) => tb.id === g.tableId))

  const saveTables = (next: Table[]) => ctx.update({ tables: next })
  const assign = async (guestId: string, tableId: string | null) => {
    const g = guests.find((x) => x.id === guestId)
    if (!g) return
    const saved = await backend.guests.save({ ...g, tableId })
    ctx.setGuests(guests.map((x) => (x.id === saved.id ? saved : x)))
  }

  const addTable = () => saveTables([...tables, { id: crypto.randomUUID(), name: t('tables.defaultName', { n: tables.length + 1 }), seats: 8 }])

  const exportPdf = () => {
    const title = invite.content.names.filter(Boolean).join(' & ')
    printHtml(
      title,
      `<h1>${esc(title)} · ${esc(t('panel.nav.mesas'))}</h1>` +
        tables
          .map((tb) => {
            const gs = eligible.filter((g) => g.tableId === tb.id)
            const names = gs.flatMap((g) => (g.response ? g.response.people.filter((p) => p.attending).map((p) => p.name) : g.people.map((p) => p.name)))
            return `<div class="tbl"><h2>${esc(tb.name)} (${names.length}/${tb.seats})</h2><p>${names.map(esc).join(', ') || '—'}</p></div>`
          })
          .join(''),
    )
  }

  const Card = ({ g }: { g: Guest }) => (
    <div className="tb-guest" draggable onDragStart={() => setDragging(g.id)} onDragEnd={() => setDragging(null)}>
      <span>
        <strong>{g.label || g.people[0]?.name}</strong>
        <small>
          {seatsOf(g)} {t('tables.seats')}
          {!g.response && usesRsvp(invite) && ` · ${t('guests.pending')}`}
        </small>
      </span>
      <select value={g.tableId ?? ''} onChange={(e) => assign(g.id, e.target.value || null)} aria-label={t('tables.moveTo')}>
        <option value="">{t('tables.none')}</option>
        {tables.map((tb) => (
          <option key={tb.id} value={tb.id}>
            {tb.name}
          </option>
        ))}
      </select>
    </div>
  )

  const drop = (tableId: string | null) => ({
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDrop: () => dragging && assign(dragging, tableId),
  })

  return (
    <div className="pg">
      <div className="pg__head">
        <div>
          <h1 className="pnl__h1">{t('panel.nav.mesas')}</h1>
          <p className="pg__lead">{t('tables.lead')}</p>
        </div>
        <div className="pg__btns">
          <button type="button" className="btn btn--small" onClick={addTable}>
            + {t('tables.add')}
          </button>
          <button type="button" className="btn btn--small" onClick={exportPdf} disabled={!tables.length}>
            {t('tables.pdf')}
          </button>
        </div>
      </div>
      <div className="pg__card">
        <Toggle label={t('tables.includePending')} hint={t('tables.includePendingHint')} checked={includePending} onChange={setIncludePending} />
        <Toggle label={t('tables.show')} hint={t('tables.showHint')} checked={invite.showTables} onChange={(showTables) => ctx.update({ showTables })} />
      </div>
      <div className="tb">
        <section className="tb-col tb-col--pool" {...drop(null)}>
          <h2>
            {t('tables.unassigned')} ({unassigned.length})
          </h2>
          {unassigned.map((g) => (
            <Card key={g.id} g={g} />
          ))}
          {!eligible.length && <p className="fld__hint">{t('tables.empty')}</p>}
        </section>
        {tables.map((tb) => {
          const gs = eligible.filter((g) => g.tableId === tb.id)
          const used = gs.reduce((n, g) => n + seatsOf(g), 0)
          return (
            <section key={tb.id} className={`tb-col ${used > tb.seats ? 'is-over' : ''}`} {...drop(tb.id)}>
              <div className="tb-col__head">
                <input className="tb-col__name" value={tb.name} onChange={(e) => saveTables(tables.map((x) => (x.id === tb.id ? { ...x, name: e.target.value } : x)))} aria-label={t('tables.name')} />
                <span className="tb-col__count">
                  {used}/
                  <input type="number" min={1} max={40} value={tb.seats} onChange={(e) => saveTables(tables.map((x) => (x.id === tb.id ? { ...x, seats: Number(e.target.value) || 1 } : x)))} aria-label={t('tables.capacity')} />
                </span>
                <button
                  type="button"
                  aria-label={t('common.remove')}
                  onClick={async () => {
                    for (const g of gs) await assign(g.id, null)
                    saveTables(tables.filter((x) => x.id !== tb.id))
                  }}
                >
                  ×
                </button>
              </div>
              {gs.map((g) => (
                <Card key={g.id} g={g} />
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
