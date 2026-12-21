import { useT } from '../i18n'
import { formatRsvpPrice } from '../lib/price'
import { safeLink } from '../lib/safeUrl'
import type { ExternalLink, InviteContent, RsvpMode } from './backend/types'
import { Choice, Field } from './ui'

/** Links de fora do convite: listas de presentes em lojas e confirmação em outro site */

const MAX_LINKS = 8

/** Campo de endereço que avisa quando o link não vai funcionar no convite */
export function LinkField({ label, value, onChange, hint, placeholder = 'https://' }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string }) {
  const t = useT()
  const bad = value.trim() !== '' && !safeLink(value)
  return (
    <Field
      label={label}
      type="url"
      inputMode="url"
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      aria-invalid={bad || undefined}
      hint={bad ? <span className="fld__hint--err">{t('links.invalid')}</span> : hint}
    />
  )
}

/** Uma ou mais listas de presentes: nome da loja + link */
export function GiftLinks({ links, onChange }: { links: ExternalLink[]; onChange: (l: ExternalLink[]) => void }) {
  const t = useT()
  const put = (i: number, patch: Partial<ExternalLink>) => onChange(links.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  return (
    <div className="ed-list">
      <div>
        <span className="fld__label">{t('links.gifts')}</span>
        <p className="fld__hint">{t('links.giftsHint')}</p>
      </div>
      {links.map((l, i) => (
        <div key={i} className="ed-list__item">
          <div className="ed-list__head">
            <span>#{i + 1}</span>
            <button type="button" onClick={() => onChange(links.filter((_, j) => j !== i))}>
              {t('common.remove')}
            </button>
          </div>
          <Field label={t('links.label')} placeholder={t('links.labelPh')} maxLength={60} value={l.label} onChange={(label) => put(i, { label })} />
          <LinkField label={t('links.url')} value={l.url} onChange={(url) => put(i, { url })} />
        </div>
      ))}
      {links.length < MAX_LINKS && (
        <button type="button" className="btn btn--small" onClick={() => onChange([...links, { label: '', url: '' }])}>
          + {t('links.add')}
        </button>
      )}
    </div>
  )
}

/** Como os convidados confirmam: não pedir, pela Celebrio (adicional pago) ou num site de fora */
export function RsvpModeField({ value, onChange, included }: { value: InviteContent['rsvp']; onChange: (v: InviteContent['rsvp']) => void; included: boolean }) {
  const t = useT()
  const price = formatRsvpPrice()
  return (
    <>
      <Choice<RsvpMode>
        label={t('rsvpAddon.choose')}
        value={value.mode}
        onChange={(mode) => onChange({ ...value, mode })}
        options={[
          { value: 'none', label: t('rsvpAddon.none.label'), hint: t('rsvpAddon.none.hint') },
          { value: 'celebrio', label: t('rsvpAddon.celebrio.label'), hint: included ? t('rsvpAddon.celebrio.included') : t('rsvpAddon.celebrio.hint', { price }) },
          { value: 'link', label: t('rsvpAddon.link.label'), hint: t('rsvpAddon.link.hint') },
        ]}
      />
      {value.mode === 'link' && <LinkField label={t('rsvpAddon.link.field')} value={value.link} onChange={(link) => onChange({ ...value, link })} hint={t('rsvpAddon.link.fieldHint')} />}
    </>
  )
}
