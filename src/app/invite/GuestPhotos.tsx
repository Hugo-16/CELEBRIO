import { useEffect, useRef, useState } from 'react'
import type { InviteViewMode } from './InviteView'

type Props = {
  date: string
  before: string
  after: string
  mode: InviteViewMode
  paid: boolean
  t: (k: string, v?: Record<string, string | number>) => string
  onUpload?: (file: File, by: string) => Promise<void>
  load?: () => Promise<{ url: string; by: string }[]>
  guestName: string
}

/** Álbum dos convidados: abre no dia do evento e recebe fotos sem cadastro */
export function GuestPhotos({ date, before, after, mode, paid, t, onUpload, load, guestName }: Props) {
  const started = !date || new Date(`${date}T00:00:00`).getTime() <= Date.now()
  const [photos, setPhotos] = useState<{ url: string; by: string }[]>([])
  const [busy, setBusy] = useState(0)
  const [name, setName] = useState(guestName)
  const input = useRef<HTMLInputElement>(null)
  const canUpload = mode === 'live' && paid && started && onUpload

  useEffect(() => {
    if (mode === 'live' && started && load) load().then(setPhotos).catch(() => {})
  }, [mode, started, load])

  const send = async (files: FileList | null) => {
    if (!files || !onUpload) return
    setBusy(files.length)
    for (const f of Array.from(files)) {
      try {
        await onUpload(f, name)
      } catch {
        /* segue com as outras */
      }
      setBusy((b) => b - 1)
    }
    if (load) setPhotos(await load())
  }

  return (
    <div className="iv-photos">
      <p className="iv-note" data-iv-reveal>
        {started ? after : before}
      </p>
      {canUpload && (
        <div className="iv-photos__upload" data-iv-reveal>
          <input className="iv-input" placeholder={t('invite.photos.yourName')} value={name} onChange={(e) => setName(e.target.value)} />
          <button type="button" className="iv-btn" onClick={() => input.current?.click()} disabled={busy > 0}>
            {busy > 0 ? t('invite.photos.sending', { n: busy }) : t('invite.photos.send')}
          </button>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => send(e.target.files)} />
        </div>
      )}
      {!!photos.length && (
        <div className="iv-photos__grid">
          {photos.slice(0, 30).map((p, i) => (
            <img key={i} src={p.url} alt={p.by ? t('invite.photos.by', { name: p.by }) : ''} loading="lazy" />
          ))}
        </div>
      )}
    </div>
  )
}
