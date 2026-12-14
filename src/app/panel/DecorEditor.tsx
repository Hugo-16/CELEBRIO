import { useRef, useState } from 'react'
import { useT } from '../../i18n'
import { DECOR_SLOTS, type DecorSlot, type InviteContent } from '../backend'

type Upload = (file: File) => Promise<string | null>

function PickImage({ label, onFile, testId }: { label: string; onFile: (f: File) => Promise<void>; testId: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button type="button" className="chip" disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? '…' : label}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/png,image/webp,image/jpeg"
        hidden
        data-testid={testId}
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          setBusy(true)
          await onFile(f)
          setBusy(false)
        }}
      />
    </>
  )
}

/** Cada ornamento: o do modelo, escondido ou um desenho próprio; e o logotipo */
export function DecorEditor({ decor, logo, onDecor, onLogo, upload }: { decor: InviteContent['decor']; logo: InviteContent['logo']; onDecor: (d: InviteContent['decor']) => void; onLogo: (l: InviteContent['logo']) => void; upload: Upload }) {
  const t = useT()
  const set = (k: DecorSlot, v: string) => onDecor({ ...decor, [k]: v })
  return (
    <div className="ed-decor">
      <p className="fld__hint">{t('editor.decor.hint')}</p>
      {DECOR_SLOTS.map((k) => {
        const v = decor[k]
        const custom = v && v !== 'hide'
        return (
          <div key={k} className="ed-decor__row" role="group" aria-label={t(`editor.decor.slots.${k}`)}>
            <span className="fld__label">{t(`editor.decor.slots.${k}`)}</span>
            <div className="chips__row">
              <button type="button" className={`chip ${!v ? 'is-on' : ''}`} aria-pressed={!v} onClick={() => set(k, '')}>
                {t('editor.decor.original')}
              </button>
              <button type="button" className={`chip ${v === 'hide' ? 'is-on' : ''}`} aria-pressed={v === 'hide'} onClick={() => set(k, 'hide')}>
                {t('editor.decor.hide')}
              </button>
              <PickImage
                label={custom ? t('editor.decor.replace') : t('editor.decor.upload')}
                testId={`decor-${k}`}
                onFile={async (f) => {
                  const url = await upload(f)
                  if (url) set(k, url)
                }}
              />
              {custom && <img className="ed-decor__thumb" src={v} alt="" />}
            </div>
          </div>
        )
      })}
      <div className="ed-decor__row" role="group" aria-label={t('editor.decor.logo')}>
        <span className="fld__label">{t('editor.decor.logo')}</span>
        <div className="chips__row">
          {(['initials', 'none'] as const).map((m) => (
            <button key={m} type="button" className={`chip ${logo.mode === m ? 'is-on' : ''}`} aria-pressed={logo.mode === m} onClick={() => onLogo({ ...logo, mode: m })}>
              {t(`editor.decor.logoModes.${m}`)}
            </button>
          ))}
          <PickImage
            label={logo.image ? t('editor.decor.replace') : t('editor.decor.logoUpload')}
            testId="logo-upload"
            onFile={async (f) => {
              const url = await upload(f)
              if (url) onLogo({ mode: 'custom', image: url })
            }}
          />
          {logo.image && (
            <button type="button" className={`chip ${logo.mode === 'custom' ? 'is-on' : ''}`} aria-pressed={logo.mode === 'custom'} onClick={() => onLogo({ ...logo, mode: 'custom' })}>
              <img className="ed-decor__thumb" src={logo.image} alt="" /> {t('editor.decor.logoModes.custom')}
            </button>
          )}
        </div>
        <p className="fld__hint">{t('editor.decor.logoHint')}</p>
      </div>
    </div>
  )
}
