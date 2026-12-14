import { useEffect, useState } from 'react'
import { siteConfig } from '../../config/site'
import { useT } from '../../i18n'
import { navigate, paths } from '../../lib/router'
import { privacyEmail, rich } from '../../components/legal/rich'
import '../../components/legal/Legal.css'
import { backend } from '../backend'
import { clearDraft } from '../draft'
import { download } from '../panel/exportFile'
import { useSession } from '../session'

/**
 * "Meus dados" (#/minha-conta): cópia dos dados (acesso e portabilidade) e
 * exclusão da conta (eliminação), art. 18 da LGPD.
 */
export function AccountPage() {
  const t = useT()
  const { ready, user } = useSession()
  const [exporting, setExporting] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [state, setState] = useState<'idle' | 'deleting' | 'deleted' | 'error'>('idle')

  useEffect(() => {
    document.title = `${t('legal.account.title')} · ${siteConfig.brand.name}`
  }, [t])

  const privacyLink = <a href={paths.privacy()}>{t('legal.privacy')}</a>
  const email = privacyEmail()
  const emailNode = email ? <a href={`mailto:${email}`}>{email}</a> : <mark className="legal__todo">{t('legal.missing.email')}</mark>

  const exportData = async () => {
    if (!user) return
    setExporting(true)
    try {
      const invites = await backend.invites.listMine()
      const full = await Promise.all(
        invites.map(async (invite) => ({
          invite,
          members: await backend.members.list(invite.id),
          guests: await backend.guests.list(invite.id),
          photos: await backend.photos.list(invite.id),
        })),
      )
      const data = { exportedAt: new Date().toISOString(), service: siteConfig.brand.name, account: user, invites: full }
      download(`celebrio-meus-dados-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json;charset=utf-8')
    } catch {
      setState('error')
    } finally {
      setExporting(false)
    }
  }

  const word = t('legal.account.word')
  const remove = async () => {
    if (confirm.trim().toUpperCase() !== word) return
    setState('deleting')
    try {
      await backend.account.deleteAccount()
      clearDraft()
      setState('deleted')
    } catch {
      setState('error')
    }
  }

  return (
    <section className="legal container">
      <header className="legal__head">
        <h1 className="legal__title">{t('legal.account.title')}</h1>
        <p className="legal__intro">{t('legal.account.lead')}</p>
      </header>

      {state === 'deleted' ? (
        <div className="account__card" role="status">
          <p>{t('legal.account.deleted')}</p>
          <div className="account__row">
            <button type="button" className="btn btn--small" onClick={() => navigate('#inicio')}>
              {t('legal.account.back')}
            </button>
          </div>
        </div>
      ) : !ready ? (
        <p className="legal__loading">{t('legal.loading')}</p>
      ) : !user ? (
        <div className="account__card">
          <p>{t('legal.account.signin')}</p>
          <div className="account__row">
            <a className="btn btn--primary btn--small" href={paths.signin(paths.account())}>
              {t('legal.account.signinCta')}
            </a>
          </div>
        </div>
      ) : (
        <>
          <p className="legal__updated">{t('legal.account.who', { email: user.email })}</p>
          <div className="account__card">
            <h2>{t('legal.account.exportTitle')}</h2>
            <p>{t('legal.account.exportText')}</p>
            <div className="account__row">
              <button type="button" className="btn btn--small" onClick={exportData} disabled={exporting}>
                {exporting ? t('legal.account.exporting') : t('legal.account.exportCta')}
              </button>
            </div>
          </div>

          <div className="account__card account__card--danger">
            <h2>{t('legal.account.deleteTitle')}</h2>
            <p>{t('legal.account.deleteText')}</p>
            <p>{t('legal.account.deletePartner')}</p>
            <p>{t('legal.account.deletePaid')}</p>
            <label className="account__row">
              <span>{t('legal.account.confirm', { word })}</span>
              <input
                className="account__input"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
            </label>
            <div className="account__row">
              <button
                type="button"
                className="btn btn--danger btn--small"
                onClick={remove}
                disabled={confirm.trim().toUpperCase() !== word || state === 'deleting'}
              >
                {state === 'deleting' ? t('legal.account.deleting') : t('legal.account.deleteCta')}
              </button>
            </div>
          </div>
        </>
      )}

      {state === 'error' && (
        <p className="account__error" role="alert">
          {t('legal.account.error')}
        </p>
      )}

      <div className="account__card">
        <h2>{t('legal.account.guestsTitle')}</h2>
        <p>{rich(t('legal.account.guestsText'), { email: emailNode })}</p>
        <p>{rich(t('legal.account.rights'), { privacy: privacyLink })}</p>
      </div>
    </section>
  )
}
