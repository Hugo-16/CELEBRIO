import { useMemo, useRef, useState } from 'react'
import { useLang, useT } from '../../i18n'
import { paths } from '../../lib/router'
import { backend, type Guest } from '../backend'
import { randomToken } from '../backend/defaults'
import { formatWhatsapp } from '../phone'
import { Area } from '../ui'
import { importToGuest, rowsToImport, type ImportRow } from './guestImport'
import { buildXlsx, parseDelimited, readSheetFile } from './sheet'
import { guestName, whatsappHref } from './whatsappLink'
import type { PanelCtx } from './PanelLayout'

const MAX_IMPORT = 1000

/** Planilha modelo, arquivo enviado ou lista colada → novos convites */
export function ImportDialog({ ctx, onClose }: { ctx: PanelCtx; onClose: () => void }) {
  const t = useT()
  const { lang } = useLang()
  const [rows, setRows] = useState<ImportRow[] | null>(null)
  const [paste, setPaste] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const template = () => {
    const blob = buildXlsx(
      t('guests.import.sheetName'),
      [
        [t('guests.import.colNames'), t('guests.import.colPhone'), t('guests.import.colLabel'), t('guests.import.colPlusOne')],
        ['Ana Souza, João Souza', '(11) 91234-5678', t('guests.import.exLabel'), t('guests.import.no')],
        ['Marina Lopes', '(21) 99876-5432', '', t('guests.import.yes')],
      ],
      [34, 22, 26, 18],
      [1],
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${t('guests.import.fileName')}.xlsx`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const load = (data: string[][]) => {
    const parsed = rowsToImport(data, lang, ctx.guests)
    if (!parsed.length) return setError(t('guests.import.nothing'))
    if (parsed.length > MAX_IMPORT) return setError(t('guests.import.tooMany', { n: MAX_IMPORT }))
    setError('')
    setRows(parsed)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try {
      load(await readSheetFile(file))
    } catch {
      setError(t('guests.import.badFile'))
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const toAdd = rows?.filter((r) => !r.duplicate) ?? []
  const invalid = toAdd.filter((r) => r.phone === null).length
  const noPhone = toAdd.filter((r) => r.phone === '').length

  const save = async () => {
    setBusy(true)
    try {
      await backend.guests.saveMany(toAdd.map((r) => importToGuest(r, ctx.invite.id, randomToken())))
      await ctx.reloadGuests()
      onClose()
    } catch {
      setError(t('guests.import.saveError'))
      setBusy(false)
    }
  }

  return (
    <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="imp-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dlg__box dlg__box--wide">
        <h2 id="imp-title">{t('guests.import.title')}</h2>
        {!rows ? (
          <>
            <ol className="imp__steps">
              <li>
                <p>{t('guests.import.step1')}</p>
                <button type="button" className="btn btn--small" onClick={template}>
                  ↓ {t('guests.import.template')}
                </button>
                <p className="fld__hint">{t('guests.import.step1Hint')}</p>
              </li>
              <li>
                <p>{t('guests.import.step2')}</p>
                <label className="btn btn--primary btn--small imp__file">
                  {t('guests.import.choose')}
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".xlsx,.csv,.txt,.tsv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(e) => onFile(e.target.files?.[0])}
                  />
                </label>
              </li>
            </ol>
            <details className="imp__paste">
              <summary>{t('guests.import.pasteTitle')}</summary>
              <Area
                label={t('guests.import.pasteLabel')}
                hint={t('guests.import.pasteHint')}
                value={paste}
                onChange={setPaste}
                rows={6}
                placeholder={'Ana Souza, João Souza\t(11) 91234-5678\nMarina Lopes (21) 99876-5432'}
              />
              <button type="button" className="btn btn--small" disabled={!paste.trim()} onClick={() => load(parseDelimited(paste))}>
                {t('guests.import.read')}
              </button>
            </details>
            {error && (
              <p className="pg__warn" role="alert">
                {error}
              </p>
            )}
            <div className="dlg__actions">
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--small" onClick={onClose}>
                {t('common.cancel')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p>{t('guests.import.found', { n: toAdd.length })}</p>
            {invalid > 0 && <p className="pg__warn">{t('guests.import.invalidPhones', { n: invalid })}</p>}
            {noPhone > 0 && <p className="fld__hint">{t('guests.import.noPhones', { n: noPhone })}</p>}
            <div className="imp__preview">
              <table className="pg__table">
                <thead>
                  <tr>
                    <th>{t('guests.people')}</th>
                    <th>WhatsApp</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className={r.duplicate ? 'imp__dup' : undefined}>
                      <td>
                        <strong>{r.label || r.names.join(', ')}</strong>
                        {r.label && <small className="pg__tag">{r.names.join(', ')}</small>}
                        {r.plusOne && <small className="pg__tag">+1</small>}
                        {r.duplicate && <small className="pg__tag">{t('guests.import.duplicate')}</small>}
                      </td>
                      <td>
                        {r.phone ? (
                          formatWhatsapp(r.phone)
                        ) : r.phone === null ? (
                          <span className="fld__hint--err">
                            {r.phoneRaw} · {t('guests.import.invalid')}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {error && (
              <p className="pg__warn" role="alert">
                {error}
              </p>
            )}
            <div className="dlg__actions">
              <button type="button" className="btn btn--small" onClick={() => setRows(null)}>
                {t('common.back')}
              </button>
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--primary btn--small" disabled={!toAdd.length || busy} onClick={save}>
                {busy ? t('common.saving') : t('guests.import.add', { n: toAdd.length })}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Envio guiado: abre a conversa de cada convidado no WhatsApp do próprio
 * anfitrião, já com a mensagem e o link pessoal. Ele só toca em enviar,
 * volta para cá e segue para o próximo.
 */
export function SendDialog({ ctx, onClose }: { ctx: PanelCtx; onClose: () => void }) {
  const t = useT()
  const { lang } = useLang()
  const { invite } = ctx
  // a fila é montada ao abrir: quem tem WhatsApp e ainda não recebeu
  const [queue] = useState(() => ctx.guests.filter((g) => g.phone && !g.sentAt))
  const [pos, setPos] = useState(0)
  const [sent, setSent] = useState(0)
  const withoutPhone = useMemo(() => ctx.guests.filter((g) => !g.phone).length, [ctx.guests])
  const current = queue[pos]

  const markSent = async (g: Guest) => {
    const updated = { ...g, sentAt: new Date().toISOString() }
    ctx.setGuests(ctx.guests.map((x) => (x.id === g.id ? updated : x)))
    setSent((n) => n + 1)
    setPos((p) => p + 1)
    try {
      await backend.guests.save(updated)
    } catch {
      /* fica marcado na tela; na próxima carga do painel volta a aparecer na fila */
    }
  }

  return (
    <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="send-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dlg__box">
        <h2 id="send-title">{t('guests.send.title')}</h2>
        {!invite.paid ? (
          <>
            <p className="pg__warn">{t('guests.send.notPaid')}</p>
            <div className="dlg__actions">
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--small" onClick={onClose}>
                {t('common.close')}
              </button>
              <a className="btn btn--primary btn--small" href={paths.panel(invite.id, 'pagamento')}>
                {t('guests.send.publish')}
              </a>
            </div>
          </>
        ) : !queue.length ? (
          <>
            <p>{t('guests.send.nobody')}</p>
            <div className="dlg__actions">
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--small" onClick={onClose}>
                {t('common.close')}
              </button>
            </div>
          </>
        ) : current ? (
          <>
            <p className="fld__hint">{t('guests.send.how')}</p>
            <div className="snd__bar" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={pos}>
              <span style={{ width: `${(pos / queue.length) * 100}%` }} />
            </div>
            <p className="snd__count">{t('guests.send.progress', { n: pos + 1, total: queue.length })}</p>
            <div className="snd__card">
              <strong>{guestName(current, lang)}</strong>
              <small>{formatWhatsapp(current.phone)}</small>
            </div>
            <a className="btn btn--primary snd__go" href={whatsappHref(t, invite, current, lang)} target="_blank" rel="noopener noreferrer" onClick={() => markSent(current)}>
              {t('guests.send.open')}
            </a>
            <div className="dlg__actions">
              <button type="button" className="btn btn--small" onClick={() => setPos((p) => p + 1)}>
                {t('guests.send.skip')}
              </button>
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--small" onClick={onClose}>
                {t('guests.send.later')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p>{t('guests.send.done', { n: sent })}</p>
            {withoutPhone > 0 && <p className="fld__hint">{t('guests.send.withoutPhone', { n: withoutPhone })}</p>}
            <div className="dlg__actions">
              <span className="pnl__spacer" />
              <button type="button" className="btn btn--primary btn--small" onClick={onClose}>
                {t('common.close')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
