import { useEffect, useState } from 'react'
import { useT, type Lang } from '../../i18n'
import { navigate, paths } from '../../lib/router'
import { backend, type Invite } from '../backend'
import { useSession } from '../session'
import { InviteView } from './InviteView'

/** Prévia em tela cheia para o casal (antes ou depois de publicar) */
export function PreviewPage({ inviteId }: { inviteId: string }) {
  const t = useT()
  const { ready, user } = useSession()
  const [invite, setInvite] = useState<Invite | null | undefined>(undefined)
  const [lang, setLang] = useState<Lang>('pt-BR')

  useEffect(() => {
    if (ready && !user) navigate(paths.signin(paths.preview(inviteId)))
    if (user)
      backend.invites.get(inviteId).then((i) => {
        setInvite(i)
        if (i) setLang(i.baseLang)
      })
  }, [ready, user, inviteId])

  if (invite === undefined) return <div className="iv-page iv-page--msg">{t('common.loading')}</div>
  if (!invite) return <div className="iv-page iv-page--msg">{t('invite.notFound')}</div>

  return (
    <div className="iv-page">
      <div className="iv-page__frame">
        <InviteView
          invite={invite}
          guest={null}
          lang={lang}
          onLangChange={setLang}
          mode="preview"
          banner={
            !invite.paid && (
              <div className="iv-banner">
                <span>{t('invite.previewBanner')}</span>
                <a className="btn btn--primary btn--small" href={paths.panel(invite.id, 'pagamento')}>
                  {t('invite.previewPublish')}
                </a>
              </div>
            )
          }
        />
      </div>
    </div>
  )
}
