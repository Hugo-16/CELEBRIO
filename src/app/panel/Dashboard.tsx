import { useEffect, useState } from 'react'
import { useT } from '../../i18n'
import { paths, type PanelSection } from '../../lib/router'
import { backend } from '../backend'
import type { PanelCtx } from './PanelLayout'

/** Início do painel: checklist com o progresso do convite */
export function Dashboard({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite, guests } = ctx
  const [members, setMembers] = useState(1)
  useEffect(() => {
    backend.members.list(invite.id).then((m) => setMembers(m.length))
  }, [invite.id])

  const steps: { key: string; to: PanelSection; done: boolean }[] = [
    { key: 'configure', to: 'convite', done: true },
    { key: 'personal', to: 'convite', done: Boolean(invite.content.cover.photo || invite.content.music.custom || invite.content.story.text) },
    { key: 'partner', to: 'parceiro', done: members > 1 },
    { key: 'publish', to: 'pagamento', done: invite.paid },
    { key: 'send', to: 'convidados', done: guests.length > 0 },
    { key: 'rsvp', to: 'confirmacoes', done: guests.some((g) => g.response) },
    { key: 'tables', to: 'mesas', done: guests.some((g) => g.tableId) },
  ]
  const done = steps.filter((s) => s.done).length
  const pct = Math.round((done / steps.length) * 100)
  const next = steps.find((s) => !s.done)

  return (
    <div className="dash">
      <h1 className="pnl__h1">{t('panel.dash.title')}</h1>
      <div className="dash__progress">
        <span>{t('panel.dash.progress', { done, total: steps.length })}</span>
        <span>{pct}%</span>
        <div className="dash__bar">
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ol className="dash__steps">
        {steps.map((s, i) => (
          <li key={s.key} className={`${s.done ? 'is-done' : ''} ${next === s ? 'is-next' : ''}`}>
            <span className="dash__dot" aria-hidden="true">
              {s.done ? '✓' : i + 1}
            </span>
            <a href={paths.panel(invite.id, s.to)} className="dash__card">
              <strong>{t(`panel.dash.steps.${s.key}.title`)}</strong>
              {s.done && <span className="dash__ok">{t('panel.dash.done')}</span>}
              <span>{t(`panel.dash.steps.${s.key}.text`)}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}
