import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useT } from '../../i18n'
import { absoluteUrl, paths } from '../../lib/router'
import { backend, type Photo } from '../backend'
import type { PanelCtx } from './PanelLayout'
import { HowSteps } from './HowSteps'
import casal from '../../assets/convites/laco-cetim/pecas/casal.webp'
import buque from '../../assets/convites/laco-cetim/pecas/buque.webp'
import aliancas from '../../assets/convites/laco-cetim/pecas/aliancas.webp'

/** fotos de exemplo (artes do Laço de Cetim) enquanto o álbum está vazio */
function SampleAlbum() {
  const t = useT()
  return (
    <div className="ph-sample" aria-hidden="true">
      {[casal, buque, aliancas].map((src, i) => (
        <figure key={i} className={`ph-sample__pic ph-sample__pic--${i}`}>
          <img src={src} alt="" />
          <figcaption>{t('photos.sample')}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/** Álbum com as fotos enviadas pelos convidados */
export function Photos({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite } = ctx
  const [photos, setPhotos] = useState<Photo[]>([])
  const [qr, setQr] = useState('')
  useEffect(() => {
    backend.photos.list(invite.id).then(setPhotos)
    QRCode.toDataURL(absoluteUrl(paths.guest(invite.slug)), { width: 600, margin: 2, color: { dark: '#39418a' } }).then(setQr)
  }, [invite.id, invite.slug])

  if (!invite.paid)
    return (
      <div className="pg pg--center">
        <h1 className="pnl__h1">{t('panel.nav.fotos')}</h1>
        <div className="pg__card ph-intro">
          <SampleAlbum />
          <div className="ph-intro__text">
            <p className="pg__lead">{t('photos.locked')}</p>
            <HowSteps base="photos.how" />
            <a href={paths.panel(invite.id, 'pagamento')} className="btn btn--primary btn--small">
              {t('panel.pending.cta')}
            </a>
          </div>
        </div>
      </div>
    )

  return (
    <div className="pg pg--center">
      <h1 className="pnl__h1">{t('panel.nav.fotos')}</h1>
      <p className="pg__lead">{t('photos.lead')}</p>
      <div className="pg__card pg__qr">
        {qr && <img src={qr} alt="" width={140} height={140} />}
        <div>
          <p>{t('photos.qr')}</p>
          {qr && (
            <a href={qr} download={`qr-${invite.slug}.png`} className="btn btn--small">
              {t('photos.qrOpen')}
            </a>
          )}
        </div>
      </div>
      {!photos.length ? (
        <div className="pg__card ph-intro">
          <SampleAlbum />
          <div className="ph-intro__text">
            <p className="pg__lead">{t('photos.empty')}</p>
            <HowSteps base="photos.how" />
          </div>
        </div>
      ) : (
        <div className="ph-grid">
          {photos.map((p) => (
            <figure key={p.id}>
              <img src={p.url} alt="" loading="lazy" />
              <figcaption>
                <span>{p.by}</span>
                <a href={p.url} download target="_blank" rel="noopener noreferrer">
                  {t('photos.download')}
                </a>
                <button type="button" onClick={() => window.confirm(t('photos.confirmDelete')) && backend.photos.remove(p.id).then(() => setPhotos(photos.filter((x) => x.id !== p.id)))}>
                  {t('common.remove')}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
