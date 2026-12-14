import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { eventCategories } from '../../content/events'
import { templatesByCategory, themes, templateTitle } from '../../content/templates'
import { InviteCard } from '../../components/InviteCard'
import { LANGS, useLang, useT, type Lang } from '../../i18n'
import { paths, navigate } from '../../lib/router'
import { backend, isDemo, type EnvelopeColor, type EnvelopeStyle, type EventFormat, type InviteContent } from '../backend'
import { clearDraft, loadDraft, newDraft, saveDraft, type Draft } from '../draft'
import { useSession } from '../session'
import { InviteView } from '../invite/InviteView'
import { Choice, Chips, ColorList, Field, LivePhone, Toggle, Area } from '../ui'
import { Flag } from '../../components/LanguageSwitcher'
import { INVITE_TRANSLATION } from '../../config/site'

const COUPLE_EVENTS = ['casamento', 'noivado', 'cha-de-panela', 'cha-revelacao']
const STEPS = ['model', 'people', 'places', 'details'] as const

/**
 * Assistente de criação em 4 passos, sem login. O rascunho fica salvo neste
 * navegador e vira o convite quando a pessoa cria a conta no fim.
 */
export function Wizard({ template, category }: { template?: string; category?: string }) {
  const t = useT()
  const { lang } = useLang()
  const { user } = useSession()
  const finishing = window.location.hash.includes('finalizar=1')
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = loadDraft()
    if (saved && (!template || saved.templateId === template)) return saved
    return newDraft(lang, template, category)
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const creating = useRef(false)
  const [previewLang, setPreviewLang] = useState<Lang>(draft.baseLang)

  useEffect(() => saveDraft(draft), [draft])
  useEffect(() => {
    document.title = `${t('wizard.docTitle')} · Celebrio`
  }, [t])

  const c = draft.content
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))
  const setC = (patch: Partial<InviteContent>) => setDraft((d) => ({ ...d, content: { ...d.content, ...patch } }))
  const couple = COUPLE_EVENTS.includes(draft.category)
  const models = templatesByCategory(draft.category)

  // se voltou do login para finalizar, cria o convite
  useEffect(() => {
    if (finishing && user) void create()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishing, user])

  const canNext = [
    Boolean(draft.templateId),
    Boolean(c.names[0]?.trim() && (!couple || c.names[1]?.trim()) && c.date),
    Boolean(c.city.trim() && c.venues.ceremony.name.trim()),
    true,
  ][draft.step]

  async function create() {
    if (creating.current) return
    creating.current = true
    setBusy(true)
    setError('')
    try {
      const inv = await backend.invites.create({
        category: draft.category,
        templateId: draft.templateId,
        baseLang: draft.baseLang,
        languages: INVITE_TRANSLATION ? draft.languages : [draft.baseLang],
        content: draft.content,
      })
      clearDraft()
      navigate(paths.panel(inv.id))
    } catch (e) {
      setError(t('common.error') + (import.meta.env.DEV ? ` (${(e as Error).message})` : ''))
      setBusy(false)
      creating.current = false
    }
  }

  const finish = () => {
    if (user) void create()
    else navigate(paths.signin(paths.create() + '?finalizar=1'))
  }

  const preview = useMemo(
    () => ({
      id: 'rascunho',
      slug: '',
      category: draft.category,
      templateId: draft.templateId || models[0]?.id || '',
      baseLang: draft.baseLang,
      languages: INVITE_TRANSLATION ? draft.languages : [draft.baseLang],
      content: draft.content,
      translations: {},
      openLink: false,
      paid: false,
      showTables: false,
      tables: [],
    }),
    [draft, models],
  )
  const [replay, setReplay] = useState(0)

  return (
    <section className="wiz container">
      <div className="wiz__main">
        <header className="wiz__head">
          <h1 className="wiz__title">{t('wizard.title')}</h1>
          <p className="wiz__lead">{t('wizard.lead')}</p>
          <div className="wiz__bar" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s} className={i <= draft.step ? 'is-on' : ''} />
            ))}
          </div>
          <p className="wiz__step">
            {t('wizard.stepOf', { n: draft.step + 1, total: STEPS.length })}: {t(`wizard.steps.${STEPS[draft.step]}`)}
          </p>
        </header>

        {draft.step === 0 && (
          <div className="wiz__body">
            <fieldset className="chips">
              <legend className="fld__label">{t('wizard.model.event')}</legend>
              <div className="chips__row">
                {eventCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`chip ${draft.category === cat.id ? 'is-on' : ''}`}
                    aria-pressed={draft.category === cat.id}
                    onClick={() => {
                      const first = templatesByCategory(cat.id)[0]
                      set({ category: cat.id, templateId: first?.id ?? '', content: { ...c, palette: first?.theme ?? c.palette } })
                    }}
                  >
                    {t(`events.${cat.id}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="fld">
              <span className="fld__label">{t('wizard.model.model')}</span>
              <p className="fld__hint">{t('wizard.model.modelHint')}</p>
              <div className="wiz__models" role="radiogroup" aria-label={t('wizard.model.model')}>
                {models.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={draft.templateId === m.id}
                    className={`wiz__model ${draft.templateId === m.id ? 'is-on' : ''}`}
                    style={{ '--backdrop': themes[m.theme].backdrop } as CSSProperties}
                    onClick={() => set({ templateId: m.id, content: { ...c, palette: m.theme } })}
                  >
                    <InviteCard template={m} decorative />
                    <span>{templateTitle(m)}</span>
                  </button>
                ))}
              </div>
            </div>

            <Choice<EnvelopeStyle>
              label={t('wizard.model.envelope')}
              value={c.envelope.style}
              onChange={(style) => setC({ envelope: { ...c.envelope, style } })}
              columns={4}
              options={(['ribbon', 'seal', 'plain', 'none'] as const).map((v) => ({ value: v, label: t(`envelope.style.${v}`) }))}
            />
            {c.envelope.style !== 'none' && (
              <Choice<EnvelopeColor>
                label={t('wizard.model.envelopeColor')}
                value={c.envelope.color}
                onChange={(color) => setC({ envelope: { ...c.envelope, color } })}
                options={[
                  { value: 'cream', label: t('envelope.color.cream'), swatch: 'var(--cream)' },
                  { value: 'indigo', label: t('envelope.color.indigo'), swatch: 'var(--indigo)' },
                  { value: 'wine', label: t('envelope.color.wine'), swatch: 'var(--wine)' },
                ]}
              />
            )}
            <p className="wiz__tip">{t('wizard.model.tip')}</p>
          </div>
        )}

        {draft.step === 1 && (
          <div className="wiz__body">
            <div className="wiz__row">
              <Field label={couple ? t('wizard.people.name1') : t('wizard.people.name')} required value={c.names[0] ?? ''} onChange={(v) => setC({ names: [v, c.names[1] ?? ''] })} autoComplete="given-name" />
              <Field label={couple ? t('wizard.people.name2') : t('wizard.people.name2Optional')} required={couple} value={c.names[1] ?? ''} onChange={(v) => setC({ names: [c.names[0] ?? '', v] })} />
            </div>
            <Field label={t('wizard.people.date')} type="date" required value={c.date} onChange={(date) => setC({ date })} />
            <Toggle label={t('wizard.people.kids')} hint={t('wizard.people.kidsHint')} checked={c.kidsAllowed} onChange={(kidsAllowed) => setC({ kidsAllowed })} />
            <Choice<EventFormat>
              label={t('wizard.people.format')}
              value={c.format}
              onChange={(format) => setC({ format })}
              options={(['single', 'moments', 'multi'] as const).map((v) => ({ value: v, label: t(`format.${v}.label`), hint: t(`format.${v}.hint`) }))}
            />
            {INVITE_TRANSLATION && (
            <Chips<Lang>
              label={t('wizard.people.languages')}
              values={draft.languages}
              onChange={(languages) => set({ languages: languages.length ? languages : [draft.baseLang] })}
              options={LANGS.map((l) => ({ value: l.code, label: l.label, icon: <Flag lang={l.code} />, locked: l.code === draft.baseLang }))}
              hint={t('wizard.people.languagesHint', { lang: LANGS.find((l) => l.code === draft.baseLang)!.label })}
            />
            )}
          </div>
        )}

        {draft.step === 2 && (
          <div className="wiz__body">
            <Field label={t('wizard.places.city')} required value={c.city} onChange={(city) => setC({ city })} placeholder={t('wizard.places.cityPh')} />
            <h2 className="wiz__sub">{t('invite.venues.ceremony')}</h2>
            <Field label={t('wizard.places.venue')} required value={c.venues.ceremony.name} onChange={(name) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, name } } })} />
            <div className="wiz__row">
              <Field label={t('wizard.places.time')} type="time" value={c.venues.ceremony.time} onChange={(time) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, time } } })} />
              <Field label={t('wizard.places.address')} value={c.venues.ceremony.address} onChange={(address) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, address } } })} />
            </div>
            <Toggle label={t('wizard.places.reception')} checked={c.venues.reception.enabled} onChange={(enabled) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, enabled } } })} />
            {c.venues.reception.enabled && (
              <>
                <Field label={t('wizard.places.venue')} value={c.venues.reception.name} onChange={(name) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, name } } })} />
                <div className="wiz__row">
                  <Field label={t('wizard.places.time')} type="time" value={c.venues.reception.time} onChange={(time) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, time } } })} />
                  <Field label={t('wizard.places.address')} value={c.venues.reception.address} onChange={(address) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, address } } })} />
                </div>
              </>
            )}
            <Area label={t('wizard.places.notes')} hint={t('wizard.places.notesHint')} value={c.venues.notes} onChange={(notes) => setC({ venues: { ...c.venues, notes } })} />
          </div>
        )}

        {draft.step === 3 && (
          <div className="wiz__body">
            <h2 className="wiz__sub">{t('invite.dress.title')}</h2>
            <Field label={t('wizard.details.dressTitle')} value={c.dress.title} onChange={(title) => setC({ dress: { ...c.dress, title } })} placeholder={t('wizard.details.dressTitlePh')} />
            <Field label={t('wizard.details.dressNote')} value={c.dress.note} onChange={(note) => setC({ dress: { ...c.dress, note } })} />
            <ColorList label={t('wizard.details.colors')} colors={c.dress.colors} onChange={(colors) => setC({ dress: { ...c.dress, colors } })} hint={t('wizard.details.colorsHint')} />
            <h2 className="wiz__sub">{t('invite.gifts.title')}</h2>
            <div className="wiz__row">
              <Field label={t('wizard.details.pix')} value={c.gifts.pixKey} onChange={(pixKey) => setC({ gifts: { ...c.gifts, pixKey } })} />
              <Field label={t('wizard.details.holder')} value={c.gifts.holder} onChange={(holder) => setC({ gifts: { ...c.gifts, holder } })} />
            </div>
            <Field label={t('wizard.details.giftLink')} type="url" value={c.gifts.link} onChange={(link) => setC({ gifts: { ...c.gifts, link } })} />
            <h2 className="wiz__sub">{t('wizard.details.contact')}</h2>
            <div className="wiz__row">
              <Field label={t('wizard.details.contactField')} value={c.footer.contact} onChange={(contact) => setC({ footer: { ...c.footer, contact } })} />
              <Field label={t('wizard.details.closing')} value={c.footer.message} onChange={(message) => setC({ footer: { ...c.footer, message } })} placeholder={t('invite.footer.message')} />
            </div>
            <p className="wiz__tip">{t('wizard.details.after')}</p>
            <label className="iv-check wiz__consent">
              <input type="checkbox" checked={draft.marketing} onChange={(e) => set({ marketing: e.target.checked })} />
              {t('wizard.details.marketing')}
            </label>
          </div>
        )}

        {error && <p className="wiz__error">{error}</p>}
        <div className="wiz__nav">
          {draft.step > 0 ? (
            <button type="button" className="btn" onClick={() => set({ step: draft.step - 1 })}>
              {t('common.back')}
            </button>
          ) : (
            <a href={paths.events()} className="btn">
              {t('common.back')}
            </a>
          )}
          {draft.step < STEPS.length - 1 ? (
            <button type="button" className="btn btn--primary" disabled={!canNext} onClick={() => set({ step: draft.step + 1 })}>
              {t('common.next')}
            </button>
          ) : (
            <button type="button" className="btn btn--primary" disabled={busy} onClick={finish}>
              {busy ? t('common.saving') : user ? t('wizard.saveGo') : t('wizard.createAccount')}
            </button>
          )}
        </div>
        {isDemo && <p className="wiz__demo">{t('common.demoMode')}</p>}
      </div>

      <aside className="wiz__preview" aria-label={t('wizard.preview')}>
        <LivePhone
          footer={
            <div className="livephone__actions">
              {c.envelope.style !== 'none' && (
                <button type="button" className="btn btn--small" onClick={() => setReplay((r) => r + 1)}>
                  {t('editor.replay')}
                </button>
              )}
            </div>
          }
        >
          <InviteView invite={preview} guest={null} lang={previewLang} onLangChange={setPreviewLang} mode="editor" replayKey={replay} />
        </LivePhone>
      </aside>
    </section>
  )
}
