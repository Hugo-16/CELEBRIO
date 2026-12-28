import { useState } from 'react'
import { formatDate, useLang, useT } from '../../i18n'
import { absoluteUrl, paths } from '../../lib/router'
import { backend, type Guest } from '../backend'
import { randomToken } from '../backend/defaults'
import { normalizeWhatsapp, formatWhatsapp } from '../phone'
import { usesRsvp } from '../rsvpAddon'
import { ImportDialog, SendDialog } from './GuestsWhatsapp'
import { whatsappHref } from './whatsappLink'
import type { PanelCtx } from './PanelLayout'
import { HowSteps } from './HowSteps'
import aliancas from '../../assets/convites/laco-cetim/pecas/aliancas.webp'

/** Convidados: convites pessoais (um link por família) ou link aberto */
export function Guests({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { lang } = useLang()
  const { invite, guests } = ctx
  const rsvp = usesRsvp(invite)
  const [editing, setEditing] = useState<Guest | null>(null)
  const [importing, setImporting] = useState(false)
  const [sending, setSending] = useState(false)
  const toSend = guests.filter((g) => g.phone && !g.sentAt).length
  const [copied, setCopied] = useState('')
  const [filter, setFilter] = useState('')

  const copy = (text: string, id: string) =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id)
      setTimeout(() => setCopied(''), 1600)
    })

  const blank = (): Guest => ({
    id: crypto.randomUUID(),
    inviteId: invite.id,
    token: randomToken(),
    label: '',
    people: [{ name: '', kid: false }],
    plusOne: false,
    kids: false,
    tableId: null,
    phone: null,
    sentAt: null,
    viaOpenLink: false,
    response: null,
    createdAt: new Date().toISOString(),
  })

  const list = guests.filter((g) => !filter || (g.label + g.people.map((p) => p.name).join(' ')).toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="pg pg--center">
      <div className="pg__head">
        <div>
          <h1 className="pnl__h1">{t('panel.nav.convidados')}</h1>
          <p className="pg__lead">{t('guests.lead')}</p>
        </div>
        <div className="pg__btns">
          <button type="button" className="btn btn--small" onClick={() => setImporting(true)}>
            {t('guests.import.button')}
          </button>
          <button type="button" className="btn btn--primary btn--small" onClick={() => setEditing(blank())}>
            + {t('guests.add')}
          </button>
        </div>
      </div>

      {guests.length > 0 && (
        <div className="pg__card snd__cta">
          <div>
            <h2 className="pg__h2">{t('guests.send.ctaTitle')}</h2>
            <p className="fld__hint">{toSend ? t('guests.send.ctaText', { n: toSend }) : t('guests.send.ctaNone')}</p>
          </div>
          <button type="button" className="btn btn--primary btn--small" disabled={!toSend} onClick={() => setSending(true)}>
            {t('guests.send.button')}
          </button>
        </div>
      )}

      <div className="pg__card pg__modes">
        <h2 className="pg__h2">Como funciona a lista de convidados</h2>
        <p className="fld__hint" style={{ marginBottom: '0.9rem' }}>
          Somente as pessoas cadastradas na sua lista podem confirmar presença — ninguém consegue adicionar convidados extras nem confirmar sem estar na lista. Escolha o jeito mais prático de montar a sua:
        </p>
        <div className="pg__grid2">
          <div className="pg__mode">
            <strong>1. Cadastrar direto na Celebrio</strong>
            <p>Adicione cada família ou convidado aqui mesmo, informando os integrantes. Você pode editar ou remover nomes quando quiser e enviar o link personalizado pelo WhatsApp.</p>
            <button type="button" className="btn btn--primary btn--small" onClick={() => setEditing(blank())}>
              + {t('guests.add')}
            </button>
          </div>
          <div className="pg__mode">
            <strong>2. Importar planilha Excel</strong>
            <p>Baixe nossa planilha modelo já no formato certo, preencha no Excel com os nomes e famílias e importe tudo de uma vez. Todos aparecem aqui prontos para editar e enviar.</p>
            <button type="button" className="btn btn--small" onClick={() => setImporting(true)}>
              {t('guests.import.button')}
            </button>
          </div>
        </div>
        {!invite.paid && <p className="pg__warn">{t('guests.notPublished')}</p>}
      </div>

      {guests.length > 4 && <input className="fld__input" type="search" placeholder={t('guests.search')} value={filter} onChange={(e) => setFilter(e.target.value)} />}

      {!guests.length ? (
        <div className="pg__empty g-empty">
          <img src={aliancas} alt="" aria-hidden="true" className="g-empty__art" />
          <p>{t('guests.empty')}</p>
          <HowSteps base="guests.intro" />
        </div>
      ) : (
        <div className="pg__scroll">
          <table className="pg__table">
            <thead>
              <tr>
                <th>{t('guests.invite')}</th>
                <th>{t('guests.people')}</th>
                <th>{t(rsvp ? 'guests.status' : 'guests.sending')}</th>
                <th>
                  <span className="visually-hidden">{t('guests.actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((g) => {
                const link = absoluteUrl(paths.guest(invite.slug, g.token))
                const yes = g.response?.people.filter((p) => p.attending).length ?? 0
                const wa = whatsappHref(t, invite, g, lang)
                return (
                  <tr key={g.id}>
                    <td>
                      <strong>{g.label || g.people.map((p) => p.name).join(', ')}</strong>
                      {g.viaOpenLink && <small className="pg__tag">{t('guests.viaOpen')}</small>}
                      {g.phone && <small className="pg__tag">{formatWhatsapp(g.phone)}</small>}
                    </td>
                    <td>
                      {g.people.length}
                      {g.plusOne ? ' +1' : ''}
                      {g.kids ? ` · ${t('guests.withKids')}` : ''}
                    </td>
                    <td>
                      {!g.response && !rsvp ? (
                        !g.sentAt && '—'
                      ) : !g.response ? (
                        <span className="pg__st pg__st--wait">{t('guests.pending')}</span>
                      ) : yes ? (
                        <span className="pg__st pg__st--yes">{t('guests.yes', { n: yes })}</span>
                      ) : (
                        <span className="pg__st pg__st--no">{t('guests.no')}</span>
                      )}
                      {g.sentAt && !g.response && <small className="pg__tag">✓ {t('guests.sent')}</small>}
                    </td>
                    <td className="pg__actions">
                      <button type="button" className="btn btn--small" onClick={() => copy(link, g.id)}>
                        {copied === g.id ? t('common.copied') : t('guests.copyLink')}
                      </button>
                      <a
                        className="btn btn--small"
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (g.phone && !g.sentAt) backend.guests.save({ ...g, sentAt: new Date().toISOString() }).then(ctx.reloadGuests, () => {})
                        }}
                      >
                        WhatsApp
                      </a>
                      <button type="button" className="btn btn--small" onClick={() => setEditing(g)}>
                        {t('common.edit')}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {importing && <ImportDialog ctx={ctx} onClose={() => setImporting(false)} />}
      {sending && <SendDialog ctx={ctx} onClose={() => setSending(false)} />}

      {editing && (
        <GuestDialog
          guest={editing}
          kidsAllowed={invite.content.kidsAllowed}
          onClose={() => setEditing(null)}
          onSave={async (g) => {
            await backend.guests.save(g)
            await ctx.reloadGuests()
            setEditing(null)
          }}
          onDelete={
            guests.some((x) => x.id === editing.id)
              ? async () => {
                  await backend.guests.remove(editing.id)
                  await ctx.reloadGuests()
                  setEditing(null)
                }
              : undefined
          }
        />
      )}
    </div>
  )
}

function GuestDialog({
  guest,
  kidsAllowed,
  onClose,
  onSave,
  onDelete,
}: {
  guest: Guest
  kidsAllowed: boolean
  onClose: () => void
  onSave: (g: Guest) => Promise<void>
  onDelete?: () => Promise<void>
}) {
  const t = useT()
  const { lang } = useLang()
  const [g, setG] = useState(guest)
  const [phone, setPhone] = useState(formatWhatsapp(guest.phone ?? null))
  const [busy, setBusy] = useState(false)
  const people = g.people
  const normalized = normalizeWhatsapp(phone, lang)
  const valid = people.some((p) => p.name.trim()) && normalized !== null
  return (
    <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dlg__box">
        <h2 id="dlg-title">{onDelete ? t('guests.editTitle') : t('guests.add')}</h2>
        <p className="fld__hint">{t('guests.who')}</p>
        {people.map((p, i) => (
          <div key={i} className="dlg__person">
            <input
              className="fld__input"
              placeholder={t('guests.fullName')}
              value={p.name}
              autoFocus={i === 0}
              onChange={(e) =>
                setG({
                  ...g,
                  people: people.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
                })
              }
            />
            {kidsAllowed && (
              <label className="iv-check">
                <input
                  type="checkbox"
                  checked={p.kid}
                  onChange={(e) =>
                    setG({
                      ...g,
                      people: people.map((x, j) => (j === i ? { ...x, kid: e.target.checked } : x)),
                    })
                  }
                />
                {t('guests.kid')}
              </label>
            )}
            {people.length > 1 && (
              <button type="button" className="dlg__x" aria-label={t('common.remove')} onClick={() => setG({ ...g, people: people.filter((_, j) => j !== i) })}>
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" className="iv-link" onClick={() => setG({ ...g, people: [...people, { name: '', kid: false }] })}>
          + {t('guests.addPerson')}
        </button>
        <input className="fld__input" placeholder={t('guests.labelPh')} value={g.label} onChange={(e) => setG({ ...g, label: e.target.value })} aria-label={t('guests.label')} />
        <input
          className="fld__input"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder={t('guests.phonePh')}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-label={t('guests.phone')}
          aria-invalid={normalized === null}
        />
        {normalized === null && <p className="fld__hint fld__hint--err">{t('payment.whatsapp.invalid')}</p>}
        {g.sentAt && (
          <p className="fld__hint">
            ✓{' '}
            {t('guests.sentOn', {
              date: formatDate(g.sentAt, lang, {
                dateStyle: 'short',
                timeStyle: 'short',
              }),
            })}{' '}
            <button type="button" className="iv-link" onClick={() => setG({ ...g, sentAt: null })}>
              {t('guests.unmarkSent')}
            </button>
          </p>
        )}
        {kidsAllowed && (
          <label className="iv-check">
            <input type="checkbox" checked={g.kids} onChange={(e) => setG({ ...g, kids: e.target.checked })} />
            {t('guests.canBringKids')}
          </label>
        )}
        <label className="iv-check">
          <input type="checkbox" checked={g.plusOne} onChange={(e) => setG({ ...g, plusOne: e.target.checked })} />
          {t('guests.plusOne')}
        </label>
        <div className="dlg__actions">
          {onDelete && (
            <button type="button" className="btn btn--small dlg__del" onClick={() => window.confirm(t('guests.confirmDelete')) && onDelete()}>
              {t('common.remove')}
            </button>
          )}
          <span className="pnl__spacer" />
          <button type="button" className="btn btn--small" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="btn btn--primary btn--small"
            disabled={!valid || busy}
            onClick={async () => {
              setBusy(true)
              const digits = normalized || null
              await onSave({
                ...g,
                phone: digits,
                sentAt: digits === (guest.phone ?? null) ? g.sentAt : null,
                people: people.filter((p) => p.name.trim()),
                kids: g.kids || people.some((p) => p.kid),
              })
              setBusy(false)
            }}
          >
            {busy ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </div>
    </div>
  )
}
