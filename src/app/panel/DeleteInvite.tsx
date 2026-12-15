import { useEffect, useState } from 'react'
import { useT } from '../../i18n'
import { navigate, paths } from '../../lib/router'
import { backend } from '../backend'
import { refreshMyInvites } from '../myInvites'
import { useSession } from '../session'
import { Field } from '../ui'
import type { PanelCtx } from './PanelLayout'

/**
 * Excluir o convite para começar outro do zero. Só RASCUNHOS (decisão do Hugo,
 * 15/dez: convite pago fica salvo como foi publicado) e só a dona ou o dono.
 * Confirmação forte: explica o que se perde e pede a palavra de confirmação.
 */
export function DeleteInvite({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { user } = useSession()
  const { invite } = ctx
  const [owner, setOwner] = useState(false)
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const word = t('panel.remove.word')

  useEffect(() => {
    if (!user) return
    backend.members
      .list(invite.id)
      .then((m) => setOwner(m.some((x) => x.role === 'owner' && x.email.toLowerCase() === user.email.toLowerCase())))
      .catch(() => setOwner(false))
  }, [invite.id, user])

  if (!owner || invite.paid) return null

  const names = invite.content.names.filter(Boolean).join(' & ') || t('panel.untitled')
  const confirm = async () => {
    setState('busy')
    try {
      await backend.invites.remove(invite.id)
      refreshMyInvites()
      // começa de novo pela escolha do modelo
      navigate(paths.home('modelos'))
    } catch {
      setState('error')
    }
  }

  if (!open)
    return (
      <p className="del">
        <button type="button" className="del__open" onClick={() => setOpen(true)}>
          {t('panel.remove.open')}
        </button>
      </p>
    )

  return (
    <section className="del del--open" role="alertdialog" aria-labelledby="del-title" aria-describedby="del-text">
      <h2 id="del-title" className="pg__h2">
        {t('panel.remove.title', { names })}
      </h2>
      <p id="del-text">{t('panel.remove.text')}</p>
      <Field label={t('panel.remove.type', { word })} value={typed} onChange={setTyped} autoComplete="off" />
      <div className="del__actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setOpen(false)
            setTyped('')
            setState('idle')
          }}
        >
          {t('common.cancel')}
        </button>
        <button type="button" className="btn del__confirm" disabled={typed.trim().toUpperCase() !== word.toUpperCase() || state === 'busy'} onClick={confirm}>
          {state === 'busy' ? t('common.loading') : t('panel.remove.confirm')}
        </button>
      </div>
      {state === 'error' && (
        <p className="wiz__error" role="alert">
          {t('common.error')}
        </p>
      )}
    </section>
  )
}
