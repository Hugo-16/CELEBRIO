import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { eventCategories } from '../../content/events'
import { templatesByCategory, themes, templateTitle } from '../../content/templates'
import { InviteCard } from '../../components/InviteCard'
import { LANGS, useLang, useT, type Lang } from '../../i18n'
import { paths, navigate } from '../../lib/router'
import { FUNNEL, once, track } from '../../lib/analytics'
import { backend, isDemo, MUSIC_ICONS, type EventFormat, type FontPair, type InviteContent, type MusicIcon } from '../backend'
import { clearDraft, loadDraft, newDraft, saveDraft, type Draft } from '../draft'
import { useSession } from '../session'
import { InviteView } from '../invite/InviteView'
import { Choice, Chips, ColorList, Field, LivePhone, Panel, Toggle, Area } from '../ui'
import { GiftLinks, RsvpModeField } from '../ExternalLinks'
import { formatPhotosPrice } from '../../lib/price'
import { Flag } from '../../components/LanguageSwitcher'
import { INVITE_TRANSLATION } from '../../config/site'
import { Logo } from '../../components/Logo'
import { LanguageSwitcher } from '../../components/LanguageSwitcher'
import { HexColor, TypographyEditor } from '../panel/TypographyEditor'
import { OpeningEditor } from '../panel/OpeningEditor'
import { ColorsEditor } from '../panel/ColorsEditor'
import { refreshMyInvites } from '../myInvites'
import { checkAudio, MUSIC_ACCEPT } from '../backend/audio'
import { clearDraftMusic, loadDraftMusic, saveDraftMusic, type DraftMusic } from '../draftMusic'
import type { ThemeName } from '../../content/templates'

const COUPLE_EVENTS = ['casamento', 'noivado', 'cha-de-panela', 'cha-revelacao']
/**
 * Etapas do menu lateral. Só o essencial é obrigatório (nomes, data e local);
 * o resto (abertura, fontes e cores, música, detalhes) fica em "Toques finais",
 * opcional. A escolha do modelo só aparece para quem chegou sem modelo.
 */
type Step = 'model' | 'people' | 'places' | 'envelope' | 'extras'
const STEP_ICONS: Record<Step, string> = {
  model: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h5',
  people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5M16 14c3 0 5 2 5 5',
  places: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  envelope: 'M3 6h18v12H3zM3 7l9 7 9-7',
  extras: 'M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z',
}
const MUSIC_ICON =
  'M12.6 21.2 11.4 3.6c-.1-1.6 1.6-1.8 2.2-.6.9 1.7-.1 3.9-2.2 5.7-2.6 2.2-4.1 4-3.8 6.4.3 2.4 2.9 3.6 5.2 2.9 2.2-.7 3.2-3.1 2.1-4.7-1-1.5-3.4-1.6-4.4-.2-.8 1.1-.3 2.6 1 2.9M12.6 21.2c.1 1.3-.9 2.1-2 1.9-.8-.1-1.3-.8-1-1.5'

/**
 * Assistente de criação curto, sem login: quem celebra, onde e quando, e
 * toques finais opcionais. O rascunho fica salvo neste navegador e vira o
 * convite quando a pessoa cria a conta no fim.
 */
export function Wizard({ template, category }: { template?: string; category?: string }) {
  const t = useT()
  const { lang } = useLang()
  const { ready, user } = useSession()
  // login obrigatório antes de começar a editar o convite
  useEffect(() => {
    if (ready && !user) navigate(paths.signin(window.location.hash || paths.create(template, category)))
  }, [ready, user, template, category])
  const finishing = window.location.hash.includes('finalizar=1')
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = loadDraft()
    const d = saved && (!template || saved.templateId === template) ? saved : newDraft(lang, template, category)
    const total = d.pickModel ? 5 : 4
    return { ...d, step: Math.min(Math.max(d.step, 0), total - 1) }
  })
  const STEPS: Step[] = draft.pickModel ? ['model', 'people', 'places', 'envelope', 'extras'] : ['people', 'places', 'envelope', 'extras']
  // celular e tablet: a prévia abre por cima do formulário
  const [peek, setPeek] = useState(false)
  useEffect(() => {
    if (!peek) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPeek(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [peek])
  const [visited, setVisited] = useState<Set<number>>(() => new Set(Array.from({ length: draft.step + 1 }, (_, i) => i)))
  const main = useRef<HTMLDivElement>(null)
  // música: fica neste navegador até o convite ser criado, e aí vai para o servidor
  const [music, setMusic] = useState<DraftMusic | null>(null)
  const [musicUrl, setMusicUrl] = useState('')
  const [musicErr, setMusicErr] = useState('')
  const musicInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    void loadDraftMusic().then((m) => m && setMusic(m))
  }, [])
  useEffect(() => {
    if (!music) {
      setMusicUrl('')
      return
    }
    const url = URL.createObjectURL(music.blob)
    setMusicUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [music])
  const musicMb = Math.round(backend.musicMaxBytes / (1024 * 1024))
  const pickMusic = async (file: File | undefined) => {
    if (!file) return
    setMusicErr('')
    try {
      const { kind, blob } = await checkAudio(file, backend.musicMaxBytes)
      const m = { blob, name: file.name.replace(/\.[^.]+$/, '') + '.' + kind.ext, type: kind.mime }
      setMusic(m)
      await saveDraftMusic(m).catch(() => {})
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setMusicErr(code === 'audio-size' ? t('editor.music.errorSize', { mb: musicMb }) : code === 'audio-type' ? t('editor.music.errorType') : t('editor.uploadError'))
    }
  }
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const creating = useRef(false)
  const [previewLang, setPreviewLang] = useState<Lang>(draft.baseLang)

  useEffect(() => saveDraft(draft), [draft])
  // funil: em que etapa da criação as pessoas param
  useEffect(() => {
    once(FUNNEL.createStart, { evento: draft.category })
    track(FUNNEL.createStep, { etapa: STEPS[draft.step], numero: draft.step + 1 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.step])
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

  // o que cada etapa exige antes de salvar (as outras são opcionais)
  const valid: Record<Step, boolean> = {
    model: Boolean(draft.templateId),
    people: Boolean(c.names[0]?.trim() && (!couple || c.names[1]?.trim()) && c.date),
    places: Boolean(c.city.trim() && c.venues.ceremony.name.trim()),
    envelope: true,
    extras: true,
  }
  const extra = (secao: string) => (open: boolean) => {
    if (open) track(FUNNEL.createExtra, { secao })
  }
  const step = STEPS[draft.step]
  const canNext = valid[step]

  const go = (i: number) => {
    setError('')
    set({ step: i })
    setVisited((v) => new Set(v).add(i))
    main.current?.scrollTo?.({ top: 0 })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
      // a música escolhida na criação vai junto (se falhar, dá para enviar de novo no painel)
      // (volta do login: a tela acabou de abrir e ainda pode não ter lido a música guardada)
      const song = music ?? (await loadDraftMusic())
      if (song) {
        try {
          const custom = await backend.uploadMusic(inv.id, new File([song.blob], song.name, { type: song.type }))
          await backend.invites.update(inv.id, { content: { ...inv.content, music: { ...inv.content.music, custom } } })
        } catch {
          /* segue sem a música */
        }
        await clearDraftMusic()
      }
      track(FUNNEL.created, { evento: draft.category, modelo: draft.templateId })
      clearDraft()
      refreshMyInvites()
      // próximo passo natural: publicar (o painel completo continua a um toque)
      navigate(paths.panel(inv.id, 'pagamento'))
    } catch (e) {
      setError(t('common.error') + (import.meta.env.DEV ? ` (${(e as Error).message})` : ''))
      setBusy(false)
      creating.current = false
    }
  }

  const finish = () => {
    // falta algo obrigatório: leva para a etapa e explica
    const missing = STEPS.findIndex((s) => !valid[s])
    if (missing >= 0) {
      go(missing)
      setError(t('wizard.missing', { step: t(`wizard.steps.${STEPS[missing]}`) }))
      return
    }
    track(FUNNEL.createFinish, { logado: Boolean(user) })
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
      content: musicUrl ? { ...draft.content, music: { ...draft.content.music, custom: musicUrl } } : draft.content,
      translations: {},
      openLink: false,
      paid: false,
      rsvpPaid: false,
      showTables: false,
      tables: [],
    }),
    [draft, models, musicUrl],
  )
  const [replay, setReplay] = useState(0)
  // na etapa da abertura, a prévia mostra o convite fechado; nas outras, aberto
  const focus = useMemo(() => ({ sec: step === 'envelope' ? 'abertura' : 'inicio', n: 0 }), [step])

  const name = user ? (user.name || user.email.split('@')[0]).split(/\s+/)[0] : ''

  // prévia ao vivo: na coluna da direita (computador) e por cima do formulário no celular
  const phone = (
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
      <InviteView invite={preview} guest={null} lang={previewLang} onLangChange={setPreviewLang} mode="editor" replayKey={replay} focus={focus} />
    </LivePhone>
  )

  if (!ready || !user) return null

  return (
    <div className="crt">
      <header className="crt__top">
        <a href="#inicio" className="crt__brand" aria-label={t('wizard.backHome')}>
          <Logo />
        </a>
        <span className="crt__title">{t('wizard.docTitle')}</span>
        <span className="crt__spacer" />
        <LanguageSwitcher className="crt__lang" />
        {user ? (
          <a href={paths.profile()} className="crt__user" title={user.email}>
            {user.avatar ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" /> : <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
            <span className="visually-hidden">{t('site.header.profile')}</span>
          </a>
        ) : null}
        <a href={paths.events()} className="crt__exit">
          {t('wizard.exit')}
        </a>
      </header>

      <nav className="crt__steps" aria-label={t('wizard.stepsNav')}>
        <p className="crt__steps-title">{t('wizard.title')}</p>
        <ol>
          {STEPS.map((s, i) => {
            const done = visited.has(i) && valid[s] && i !== draft.step
            return (
              <li key={s}>
                <button
                  type="button"
                  className={`crt__step ${i === draft.step ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                  aria-current={i === draft.step ? 'step' : undefined}
                  onClick={() => go(i)}
                >
                  <span className="crt__step-icon" aria-hidden="true">
                    {done ? (
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24">
                        <path d={STEP_ICONS[s]} />
                      </svg>
                    )}
                  </span>
                  <span className="crt__step-text">
                    <span className="crt__step-n">{t('wizard.stepOf', { n: i + 1, total: STEPS.length })}</span>
                    <span className="crt__step-label">{t(`wizard.steps.${s}`)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="crt__steps-tip">{t('wizard.lead')}</p>
      </nav>

      <div className="crt__main" ref={main}>
        <header className="wiz__head">
          <p className="wiz__step">
            {t('wizard.stepOf', { n: draft.step + 1, total: STEPS.length })}: {t(`wizard.steps.${step}`)}
          </p>
          <h1 className="wiz__title">{t(`wizard.heads.${step}.title`)}</h1>
          <p className="wiz__lead">{t(`wizard.heads.${step}.lead`)}</p>
          <div className="wiz__bar" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${STEPS.length}, 1fr)` }}>
            {STEPS.map((s, i) => (
              <span key={s} className={i <= draft.step ? 'is-on' : ''} />
            ))}
          </div>
        </header>

        {step === 'model' && (
          <div className="wiz__body">
            <fieldset className="chips">
              <legend className="fld__label">{t('wizard.model.event')}</legend>
              <div className="chips__row">
                {eventCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={!templatesByCategory(cat.id).length}
                    className={`chip ${draft.category === cat.id ? 'is-on' : ''}`}
                    aria-pressed={draft.category === cat.id}
                    onClick={() => {
                      const first = templatesByCategory(cat.id)[0]
                      set({ category: cat.id, templateId: first?.id ?? '', content: { ...c, palette: first?.theme ?? c.palette } })
                    }}
                  >
                    {t(`events.${cat.id}`)}
                    {!templatesByCategory(cat.id).length && <span className="chip__count">{t('site.events.soon')}</span>}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="fld">
              <span className="fld__label">{t('wizard.model.model')}</span>
              {models.length > 1 && <p className="fld__hint">{t('wizard.model.modelHint')}</p>}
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
            <p className="wiz__tip">{t('wizard.model.tip')}</p>
          </div>
        )}

        {step === 'people' && (
          <div className="wiz__body">
            <div className="wiz__row">
              <Field
                label={couple ? t('wizard.people.name1') : t('wizard.people.name')}
                required
                value={c.names[0] ?? ''}
                onChange={(v) => setC({ names: [v, c.names[1] ?? ''] })}
                autoComplete="given-name"
              />
              <Field label={couple ? t('wizard.people.name2') : t('wizard.people.name2Optional')} required={couple} value={c.names[1] ?? ''} onChange={(v) => setC({ names: [c.names[0] ?? '', v] })} />
            </div>
            <Field label={t('wizard.people.date')} type="date" required value={c.date} onChange={(date) => setC({ date })} />
          </div>
        )}

        {step === 'places' && (
          <div className="wiz__body">
            <Field label={t('wizard.places.city')} required value={c.city} onChange={(city) => setC({ city })} placeholder={t('wizard.places.cityPh')} />
            <h2 className="wiz__sub">{t('invite.venues.ceremony')}</h2>
            <Field label={t('wizard.places.venue')} required value={c.venues.ceremony.name} onChange={(name) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, name } } })} />
            <div className="wiz__row">
              <Field label={t('wizard.places.time')} type="time" value={c.venues.ceremony.time} onChange={(time) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, time } } })} />
              <Field label={t('wizard.places.address')} value={c.venues.ceremony.address} onChange={(address) => setC({ venues: { ...c.venues, ceremony: { ...c.venues.ceremony, address } } })} />
            </div>
            <Toggle
              label={t('wizard.places.reception')}
              checked={c.venues.reception.enabled}
              onChange={(enabled) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, enabled } } })}
            />
            {!c.venues.reception.enabled && (
              <Field
                label={`${t('wizard.places.time')} (${t('invite.venues.reception')})`}
                type="time"
                value={c.venues.reception.time}
                onChange={(time) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, time } } })}
              />
            )}
            {c.venues.reception.enabled && (
              <>
                <Field label={t('wizard.places.venue')} value={c.venues.reception.name} onChange={(name) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, name } } })} />
                <div className="wiz__row">
                  <Field
                    label={t('wizard.places.time')}
                    type="time"
                    value={c.venues.reception.time}
                    onChange={(time) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, time } } })}
                  />
                  <Field
                    label={t('wizard.places.address')}
                    value={c.venues.reception.address}
                    onChange={(address) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, address } } })}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {step === 'envelope' && (
          <div className="wiz__body">
            <OpeningEditor envelope={c.envelope} templateId={preview.templateId} names={c.names} onChange={(envelope) => setC({ envelope })} />
          </div>
        )}

        {step === 'extras' && (
          <div className="wiz__body">
            <p className="fld__hint">{t('wizard.extras.optional')}</p>
            <div className="wiz__extras">
              {!draft.pickModel && models.length > 1 && (
                <Panel title={t('wizard.extras.model')} onToggle={extra('modelo')}>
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
                </Panel>
              )}
              <Panel title={t('wizard.steps.style')} onToggle={extra('fontes-e-cores')}>
                <Choice<FontPair>
                  label={t('editor.typography.base')}
                  value={c.fonts}
                  onChange={(fonts) => setC({ fonts })}
                  options={(['classic', 'modern', 'romantic'] as const).map((v) => ({ value: v, label: t(`fonts.${v}`) }))}
                />
                <TypographyEditor value={c.typography} names={c.names} onChange={(typography) => setC({ typography })} />
                <h2 className="wiz__sub">{t('wizard.style.colors')}</h2>
                <Choice<ThemeName>
                  label={t('editor.theme.palette')}
                  value={c.palette}
                  onChange={(palette) => setC({ palette, colors: { paper: '', ink: '', accent: '', soft: '' } })}
                  columns={3}
                  options={(Object.keys(themes) as ThemeName[]).map((k) => ({ value: k, label: t(`palette.${k}`), swatch: themes[k].paper }))}
                />
                <ColorsEditor value={c.colors} onChange={(colors) => setC({ colors })} />
              </Panel>
              <Panel title={t('wizard.steps.music')} onToggle={extra('musica')}>
                <div className="wiz-music">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="wiz-music__clef">
                    <path d={MUSIC_ICON} />
                  </svg>
                  <div className="wiz-music__body">
                    {music ? (
                      <>
                        <strong className="wiz-music__name">{music.name}</strong>
                        <audio src={musicUrl} controls preload="metadata" data-testid="wiz-audio" />
                      </>
                    ) : (
                      <p className="wiz-music__empty">{t('wizard.music.empty')}</p>
                    )}
                    <div className="wiz-music__actions">
                      <button type="button" className="btn btn--primary btn--small" onClick={() => musicInput.current?.click()}>
                        {music ? t('editor.music.replace') : t('editor.music.upload')}
                      </button>
                      {music && (
                        <button
                          type="button"
                          className="btn btn--small"
                          onClick={() => {
                            setMusic(null)
                            void clearDraftMusic()
                          }}
                        >
                          {t('common.remove')}
                        </button>
                      )}
                    </div>
                    <input
                      ref={musicInput}
                      type="file"
                      accept={MUSIC_ACCEPT}
                      hidden
                      data-testid="wiz-music-upload"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        e.target.value = ''
                        void pickMusic(f)
                      }}
                    />
                  </div>
                </div>
                {musicErr && (
                  <p className="fld__hint fld__hint--err" role="alert">
                    {musicErr}
                  </p>
                )}
                <p className="fld__hint">{t('editor.music.hint', { mb: musicMb })}</p>
                <Toggle label={t('editor.music.loop')} hint={t('editor.music.loopHint')} checked={c.music.loop} onChange={(loop) => setC({ music: { ...c.music, loop } })} />
                <Choice<MusicIcon>
                  label="Ícone do botão de música"
                  value={c.music.icon || 'clef'}
                  onChange={(icon) => setC({ music: { ...c.music, icon } })}
                  columns={3}
                  options={MUSIC_ICONS.map((v) => ({
                    value: v,
                    label: v === 'clef' ? 'Clave de sol' : v === 'note' ? 'Nota musical' : v === 'vinyl' ? 'Disco de vinil' : v === 'waves' ? 'Ondas sonoras' : 'Coração',
                  }))}
                />
                <div className="wiz__row">
                  <HexColor label="Cor do fundo da música" value={c.music.bgColor ?? ''} fallback="#f5f1ea" onChange={(bgColor) => setC({ music: { ...c.music, bgColor } })} />
                  <HexColor label="Cor do ícone da música" value={c.music.iconColor ?? ''} fallback="#742428" onChange={(iconColor) => setC({ music: { ...c.music, iconColor } })} />
                </div>
                <p className="wiz__tip">{t('wizard.music.tip')}</p>
              </Panel>
              <Panel title={t('wizard.extras.more')} onToggle={extra('detalhes')}>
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
                <Area label={t('wizard.places.notes')} hint={t('wizard.places.notesHint')} value={c.venues.notes} onChange={(notes) => setC({ venues: { ...c.venues, notes } })} />
                <h2 className="wiz__sub">{t('invite.dress.title')}</h2>
                <Field label={t('wizard.details.dressTitle')} value={c.dress.title} onChange={(title) => setC({ dress: { ...c.dress, title } })} placeholder={t('wizard.details.dressTitlePh')} />
                <Field label={t('wizard.details.dressNote')} value={c.dress.note} onChange={(note) => setC({ dress: { ...c.dress, note } })} />
                <ColorList label={t('wizard.details.colors')} colors={c.dress.colors} onChange={(colors) => setC({ dress: { ...c.dress, colors } })} hint={t('wizard.details.colorsHint')} />
                <h2 className="wiz__sub">{t('invite.gifts.title')}</h2>
                <Area label={t('editor.gifts.text')} value={c.gifts.text} onChange={(text) => setC({ gifts: { ...c.gifts, text } })} />
                <div className="wiz__row">
                  <Field label={t('wizard.details.pix')} value={c.gifts.pixKey} onChange={(pixKey) => setC({ gifts: { ...c.gifts, pixKey } })} />
                  <Field label={t('wizard.details.holder')} value={c.gifts.holder} onChange={(holder) => setC({ gifts: { ...c.gifts, holder } })} />
                </div>
                <GiftLinks links={c.gifts.links} onChange={(links) => setC({ gifts: { ...c.gifts, links } })} />
                <h2 className="wiz__sub">{t('editor.sections.rsvp')}</h2>
                <RsvpModeField value={c.rsvp} onChange={(rsvp) => setC({ rsvp })} included={false} />
                <h2 className="wiz__sub">{t('invite.photos.title')}</h2>
                <Toggle
                  label={t('editor.photos.enable', { price: formatPhotosPrice() })}
                  hint={t('editor.photos.enableHint', { price: formatPhotosPrice() })}
                  checked={Boolean(c.photos.enabled)}
                  onChange={(enabled) => setC({ photos: { ...c.photos, enabled } })}
                />
                <h2 className="wiz__sub">{t('wizard.details.contact')}</h2>
                <div className="wiz__row">
                  <Field label={t('wizard.details.contactField')} value={c.footer.contact} onChange={(contact) => setC({ footer: { ...c.footer, contact } })} />
                  <Field label={t('wizard.details.closing')} value={c.footer.message} onChange={(message) => setC({ footer: { ...c.footer, message } })} placeholder={t('invite.footer.message')} />
                </div>
              </Panel>
            </div>
            <p className="wiz__tip">{t('wizard.details.after')}</p>
          </div>
        )}

        {error && <p className="wiz__error">{error}</p>}
        <div className="wiz__nav">
          {draft.step > 0 ? (
            <button type="button" className="btn" onClick={() => go(draft.step - 1)}>
              {t('common.back')}
            </button>
          ) : (
            <a href={draft.pickModel || !draft.templateId ? paths.events() : paths.detail(draft.category, draft.templateId)} className="btn">
              {t('common.back')}
            </a>
          )}
          {draft.step < STEPS.length - 1 ? (
            <button type="button" className="btn btn--primary" disabled={!canNext} onClick={() => go(draft.step + 1)}>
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

      <button type="button" className="btn btn--primary crt__peek" onClick={() => setPeek(true)} hidden={peek}>
        {t('wizard.peek')}
      </button>

      <aside className="crt__preview" data-privado aria-label={t('wizard.preview')}>
        {phone}
      </aside>

      {/* fora do <main>, que tem animação de entrada e prenderia o position: fixed */}
      {peek &&
        createPortal(
          <div className="crt-peek" role="dialog" aria-modal="true" aria-label={t('wizard.preview')} data-privado>
            <button type="button" className="btn crt-peek__close" onClick={() => setPeek(false)} autoFocus>
              {t('wizard.peekClose')}
            </button>
            {phone}
          </div>,
          document.body,
        )}
    </div>
  )
}
