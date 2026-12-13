import { useEffect, useState } from 'react'
import { useT } from '../../i18n'
import { absoluteUrl, paths } from '../../lib/router'
import { backend, type Member } from '../backend'
import { Field } from '../ui'
import type { PanelCtx } from './PanelLayout'

/** Acesso compartilhado: o parceiro entra com o próprio e-mail e edita o mesmo convite */
export function Partner({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const [members, setMembers] = useState<Member[]>([])
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [copied, setCopied] = useState(false)
  const load = () => backend.members.list(ctx.invite.id).then(setMembers)
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.invite.id])

  const link = absoluteUrl(paths.signin(paths.panel(ctx.invite.id)))

  return (
    <div className="pg">
      <h1 className="pnl__h1">{t('panel.nav.parceiro')}</h1>
      <p className="pg__lead">{t('partner.lead')}</p>
      <form
        className="pg__card"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!email.includes('@')) return
          await backend.members.add(ctx.invite.id, email, name)
          setEmail('')
          setName('')
          load()
        }}
      >
        <div className="wiz__row">
          <Field label={t('partner.email')} type="email" required value={email} onChange={setEmail} />
          <Field label={t('partner.name')} value={name} onChange={setName} />
        </div>
        <button type="submit" className="btn btn--primary btn--small">
          {t('partner.add')}
        </button>
      </form>
      <ul className="pg__list">
        {members.map((m) => (
          <li key={m.email}>
            <span>
              <strong>{m.name || m.email}</strong> <small>{m.email}</small>
            </span>
            <span className="pnl__badge">{t(`partner.role.${m.role}`)}</span>
            {m.role !== 'owner' && (
              <button type="button" className="btn btn--small" onClick={() => backend.members.remove(ctx.invite.id, m.email).then(load)}>
                {t('common.remove')}
              </button>
            )}
          </li>
        ))}
      </ul>
      {members.some((m) => m.role === 'partner') && (
        <div className="pg__card">
          <p>{t('partner.share')}</p>
          <div className="pg__copy">
            <code>{link}</code>
            <button
              type="button"
              className="btn btn--small"
              onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
            >
              {copied ? t('common.copied') : t('common.copy')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
