import { useCallback, useEffect, useState } from 'react'
import { backend, type PublicInvite } from '../backend'
import { matchLang, useLang, useT, type Lang } from '../../i18n'
import { INVITE_TRANSLATION } from '../../config/site'
import { InviteView } from './InviteView'

/** Página pública do convite: #/c/<slug>?g=<token do convidado> */
export function GuestPage({ slug, token }: { slug: string; token: string | null }) {
  const { lang: uiLang } = useLang()
  const t = useT()
  const [data, setData] = useState<PublicInvite | null | undefined>(undefined)
  const [lang, setLang] = useState<Lang>(uiLang)

  useEffect(() => {
    backend.public
      .getInvite(slug, token)
      .then((d) => {
        setData(d)
        if (d) setLang(INVITE_TRANSLATION ? (matchLang(navigator.languages ?? [navigator.language], d.invite.languages) ?? d.invite.baseLang) : d.invite.baseLang)
      })
      .catch(() => setData(null))
  }, [slug, token])

  useEffect(() => {
    if (data) document.title = data.invite.content.names.filter(Boolean).join(' & ')
  }, [data])

  const loadPhotos = useCallback(() => backend.public.listPhotos(slug), [slug])

  if (data === undefined) return <div className="iv-page iv-page--msg">{t('common.loading')}</div>
  if (!data) return <div className="iv-page iv-page--msg">{t('invite.notFound')}</div>
  if (!data.invite.paid) return <div className="iv-page iv-page--msg">{t('invite.unavailable')}</div>

  return (
    <div className="iv-page">
      <div className="iv-page__frame">
        <InviteView
          invite={data.invite}
          guest={data.guest}
          lang={lang}
          onLangChange={setLang}
          mode="live"
          onSubmitRsvp={(r, label) => backend.public.submitRsvp(slug, token, r, label)}
          onUploadPhoto={(f, by) => backend.public.uploadPhoto(slug, f, by)}
          loadPhotos={loadPhotos}
        />
      </div>
    </div>
  )
}
