import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { findTemplate, readyTemplates, templatesByCategory, themes, type ThemeName, templateTitle } from '../../content/templates'
import { eventCategories } from '../../content/events'
import { MUSIC_ACCEPT } from '../backend/audio'
import { HexColor, TypographyEditor } from './TypographyEditor'
import { OpeningEditor } from './OpeningEditor'
import { ColorsEditor } from './ColorsEditor'
import { DecorEditor } from './DecorEditor'
import { LevelSelect } from './RsvpOptionsEditor'
import { newId } from '../rsvpOptions'
import { InviteCard } from '../../components/InviteCard'
import { LANGS, langInfo, useT, type Lang } from '../../i18n'
import { paths } from '../../lib/router'
import {
  backend,
  EXTRA_QUESTIONS,
  MOMENT_KINDS,
  MUSIC_ICONS,
  type MusicIcon,
  type AskLevel,
  PROGRAM_STYLES,
  PAPER_FINISHES,
  BAND_SURFACES,
  PHOTO_TONES,
  PHOTO_FRAMES,
  type PhotoTone,
  type PhotoFrame,
  type PaperFinish,
  type BandSurface,
  type CoupleKind,
  type ProgramStyle,
  type EventFormat,
  type FontPair,
  type Invite,
  type InviteContent,
  type MomentKind,
  type SectionId,
} from '../backend'
import { GiftLinks, RsvpModeField } from '../ExternalLinks'
import { owesRsvp } from '../rsvpAddon'
import { formatPhotosPrice, formatRsvpPrice } from '../../lib/price'
import { InviteView } from '../invite/InviteView'
import { translatableEntries, translateInvite } from '../translation'
import { Area, Choice, Chips, ColorList, Field, LivePhone, Panel, Toggle } from '../ui'
import type { PanelCtx } from './PanelLayout'
import { Flag, LanguageSwitcher } from '../../components/LanguageSwitcher'
import { INVITE_TRANSLATION } from '../../config/site'

type Draft = Pick<Invite, 'content' | 'languages' | 'templateId' | 'translations'>

/**
 * Grupos do editor: o essencial primeiro, depois o visual, as informações para
 * os convidados e a confirmação de presença.
 */
type EditorGroup = 'essential' | 'visual' | 'info' | 'rsvp'
const EDITOR_GROUPS: { id: EditorGroup; keys: string[] }[] = [
  { id: 'essential', keys: ['main', 'venues', 'program', 'story', 'countdown', 'languages'] },
  { id: 'visual', keys: ['opening', 'cover', 'theme', 'typography', 'decor', 'order', 'music'] },
  { id: 'info', keys: ['dress', 'gifts', 'stays', 'faq', 'photos', 'footer'] },
  { id: 'rsvp', keys: ['rsvp'] },
]
const PANEL_ORDER = EDITOR_GROUPS.flatMap((g) => g.keys)

/** Configurar convite: formulário em seções com prévia ao vivo no celular */
/** seção do editor → parte do convite mostrada na prévia ('' = não rola) */
const PREVIEW_SECTION: Record<string, string> = {
  main: 'inicio',
  opening: 'abertura',
  cover: 'inicio',
  theme: 'inicio',
  typography: 'inicio',
  decor: 'inicio',
  music: 'inicio',
  languages: 'inicio',
  order: '',
}

export function Editor({ ctx }: { ctx: PanelCtx }) {
  const t = useT()
  const { invite } = ctx
  const [draft, setDraft] = useState<Draft>(() => ({ content: invite.content, languages: invite.languages, templateId: invite.templateId, translations: invite.translations }))
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [note, setNote] = useState('')
  const [previewLang, setPreviewLang] = useState<Lang>(invite.baseLang)
  const [replay, setReplay] = useState(0)
  const [query, setQuery] = useState('')
  // as seções do editor ficam em 4 grupos; a busca procura em todos
  const [group, setGroup] = useState<EditorGroup>('essential')
  // modelos: começa nos do próprio evento, mas qualquer estilo do site pode ser usado
  const [modelFilter, setModelFilter] = useState<string>('all')
  /** Depois de pago, nomes, data e modelo ficam como foram enviados (decisão do Hugo, 15/dez) */
  const locked = invite.paid
  const c = draft.content

  const setC = (patch: Partial<InviteContent>) => {
    setDraft((d) => ({ ...d, content: { ...d.content, ...patch } }))
    setDirty(true)
  }
  const setD = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setDirty(true)
  }

  // avisa antes de sair com alterações não salvas
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const save = async () => {
    setStatus('saving')
    setNote('')
    try {
      let next = await ctx.update({ content: draft.content, languages: draft.languages, templateId: draft.templateId, translations: draft.translations })
      if (next.languages.length > 1) {
        try {
          const tr = await translateInvite(backend, next)
          next = await ctx.update(tr)
          setDraft((d) => ({ ...d, translations: next.translations }))
          if (tr.count) setNote(t('editor.translated', { n: tr.count }))
        } catch {
          setNote(t('editor.translateUnavailable'))
        }
      }
      setDirty(false)
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('error')
    }
  }

  const preview = useMemo(() => ({ ...invite, ...draft }), [invite, draft])
  // a prévia rola até a parte do convite que está sendo editada
  const [focus, setFocus] = useState<{ sec: string; n: number }>()
  const follow = (key: string) => {
    const sec = PREVIEW_SECTION[key] ?? key
    if (sec) setFocus((f) => (f?.sec === sec ? f : { sec, n: (f?.n ?? 0) + 1 }))
  }
  const models = modelFilter === 'all' ? readyTemplates : templatesByCategory(modelFilter)
  // só há o que escolher se existir outro modelo pronto além do que o convite já usa
  const canSwitchModel = readyTemplates.some((m) => m.id !== invite.templateId)
  const musicMb = Math.round(backend.musicMaxBytes / (1024 * 1024))
  const match = (title: string) => !query || title.toLowerCase().includes(query.toLowerCase())
  const sec = (key: string) => t(`editor.sections.${key}`)

  const upload = async (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return
    try {
      apply(await backend.uploadImage(invite.id, file))
    } catch {
      setNote(t('editor.uploadError'))
    }
  }

  const uploadMusic = async (file: File | undefined) => {
    if (!file) return
    setNote('')
    try {
      const custom = await backend.uploadMusic(invite.id, file)
      setC({ music: { ...c.music, custom } })
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setNote(code === 'audio-size' ? t('editor.music.errorSize', { mb: musicMb }) : code === 'audio-type' ? t('editor.music.errorType') : t('editor.uploadError'))
    }
  }

  const venue = (which: 'ceremony' | 'reception') => {
    const v = c.venues[which]
    const put = (p: Partial<typeof v>) => setC({ venues: { ...c.venues, [which]: { ...v, ...p } } })
    return (
      <>
        <Field label={t('wizard.places.venue')} value={v.name} onChange={(name) => put({ name })} />
        <div className="wiz__row">
          <Field label={t('wizard.places.time')} type="time" value={v.time} onChange={(time) => put({ time })} />
          <Field label={t('wizard.places.address')} value={v.address} onChange={(address) => put({ address })} />
        </div>
        <Field label={t('editor.venues.maps')} type="url" value={v.maps} onChange={(maps) => put({ maps })} hint={t('editor.venues.mapsHint')} />
      </>
    )
  }

  const panels: { key: string; render: () => React.ReactNode }[] = [
    {
      key: 'main',
      render: () => (
        <>
          <div className="wiz__row">
            <Field label={t('wizard.people.name1')} value={c.names[0] ?? ''} onChange={(v) => setC({ names: [v, c.names[1] ?? ''] })} readOnly={locked} />
            <Field label={t('wizard.people.name2Optional')} value={c.names[1] ?? ''} onChange={(v) => setC({ names: [c.names[0] ?? '', v] })} readOnly={locked} />
          </div>
          <div className="wiz__row">
            <Field label={t('wizard.people.date')} type="date" value={c.date} onChange={(date) => setC({ date })} hint={t(locked ? 'editor.main.locked' : 'editor.main.dateHint')} readOnly={locked} />
            <Field label={t('wizard.places.city')} value={c.city} onChange={(city) => setC({ city })} />
          </div>
          <Choice<EventFormat>
            label={t('wizard.people.format')}
            value={c.format}
            onChange={(format) => setC({ format })}
            options={(['single', 'moments', 'multi'] as const).map((v) => ({ value: v, label: t(`format.${v}.label`), hint: t(`format.${v}.hint`) }))}
          />
        </>
      ),
    },
    {
      key: 'languages',
      render: () => (
        <>
          <Chips<Lang>
            label={t('wizard.people.languages')}
            values={draft.languages}
            onChange={(languages) => setD({ languages: languages.length ? languages : [invite.baseLang] })}
            options={LANGS.map((l) => ({ value: l.code, label: l.label, icon: <Flag lang={l.code} />, locked: l.code === invite.baseLang }))}
            hint={t('editor.languages.hint', { lang: langInfo(invite.baseLang).label })}
          />
          <TranslationReview draft={draft} baseLang={invite.baseLang} onChange={(translations) => setD({ translations })} />
        </>
      ),
    },
    {
      key: 'music',
      render: () => (
        <div className="ed-music">
          {c.music.custom && (
            <div className="ed-media">
              <audio src={c.music.custom} controls preload="metadata" />
              <button type="button" className="btn btn--small" onClick={() => setC({ music: { ...c.music, custom: '' } })}>
                {t('common.remove')}
              </button>
            </div>
          )}
          <div>
            <UploadButton label={c.music.custom ? t('editor.music.replace') : t('editor.music.upload')} accept={MUSIC_ACCEPT} onFile={uploadMusic} testId="music-upload" />
          </div>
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
        </div>
      ),
    },
    {
      key: 'typography',
      render: () => (
        <>
          <Choice<FontPair>
            label={t('editor.typography.base')}
            value={c.fonts}
            onChange={(fonts) => setC({ fonts })}
            options={(['classic', 'modern', 'romantic'] as const).map((v) => ({ value: v, label: t(`fonts.${v}`) }))}
          />
          <TypographyEditor value={c.typography} names={c.names} onChange={(typography) => setC({ typography })} />
        </>
      ),
    },
    {
      key: 'theme',
      render: () => (
        <>
          {!canSwitchModel ? null : locked ? (
            <div className="fld">
              <span className="fld__label">{t('wizard.model.model')}</span>
              <p className="fld__hint">{t('editor.theme.modelLocked')}</p>
            </div>
          ) : (
            <div className="fld">
              <span className="fld__label">{t('wizard.model.model')}</span>
              {readyTemplates.length > 1 && (
                <>
                  <p className="fld__hint">{t('editor.theme.modelsHint')}</p>
                  <div className="chips__row ed-models__filter" role="group" aria-label={t('wizard.model.event')}>
                    {['all', ...eventCategories.filter((e) => templatesByCategory(e.id).length).map((e) => e.id)].map((id) => (
                      <button key={id} type="button" className={`chip ${modelFilter === id ? 'is-on' : ''}`} aria-pressed={modelFilter === id} onClick={() => setModelFilter(id)}>
                        {id === 'all' ? t('editor.theme.all') : t(`events.${id}`)}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="wiz__models wiz__models--small">
                {models.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={draft.templateId === m.id}
                    className={`wiz__model ${draft.templateId === m.id ? 'is-on' : ''}`}
                    style={{ '--backdrop': themes[m.theme].backdrop } as CSSProperties}
                    onClick={() => setD({ templateId: m.id, content: { ...c, palette: m.theme, colors: { paper: '', ink: '', accent: '', soft: '' } } })} // modelo = conjunto pronto: traz junto as cores dele
                  >
                    <InviteCard template={m} decorative />
                    <span>{templateTitle(m)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <Choice<ThemeName>
            label={t('editor.theme.palette')}
            value={c.palette}
            onChange={(palette) => setC({ palette, colors: { paper: '', ink: c.colors.ink, accent: '', soft: '' } })}
            columns={5}
            options={(Object.keys(themes) as ThemeName[]).map((k) => ({ value: k, label: t(`palette.${k}`), swatch: themes[k].paper }))}
          />
          <ColorsEditor value={c.colors} onChange={(colors) => setC({ colors })} />
          <Choice<PaperFinish>
            label={t('editor.finish.paper')}
            value={c.finish.paper}
            onChange={(paper) => setC({ finish: { ...c.finish, paper } })}
            columns={4}
            options={PAPER_FINISHES.map((v) => ({ value: v, label: t(`editor.finish.papers.${v}`) }))}
          />
          <Choice<BandSurface>
            label={t('editor.finish.bands')}
            value={c.finish.bands}
            onChange={(bands) => setC({ finish: { ...c.finish, bands } })}
            columns={3}
            options={BAND_SURFACES.map((v) => ({ value: v, label: t(`editor.finish.bandTypes.${v}`) }))}
          />
          {findTemplate(draft.templateId)?.art?.pieces?.couple && (
            <Choice<CoupleKind>
              label={t('editor.couple.label')}
              value={c.couple}
              onChange={(couple) => setC({ couple })}
              columns={2}
              options={(['mixed', 'mixedCurly', 'mixedAfroStraight', 'mixedStraightCurly', 'grooms', 'brides'] as const).map((v) => {
                const p = findTemplate(draft.templateId)?.art?.pieces
                const has =
                  v === 'mixed'
                    ? p?.couple
                    : v === 'mixedCurly'
                      ? p?.coupleMixedCurly
                      : v === 'mixedAfroStraight'
                        ? p?.coupleMixedAfroStraight
                        : v === 'mixedStraightCurly'
                          ? p?.coupleMixedStraightCurly
                          : v === 'brides'
                            ? p?.coupleBrides
                            : p?.coupleGrooms
                return { value: v, label: t(`editor.couple.${v}`), disabled: !has, hint: has ? undefined : t('editor.couple.soon') }
              })}
            />
          )}
        </>
      ),
    },
    {
      key: 'opening',
      render: () => (
        <>
          <OpeningEditor envelope={c.envelope} templateId={draft.templateId} names={c.names} onChange={(envelope) => setC({ envelope })} />
          {c.envelope.style !== 'none' && (
            <button type="button" className="btn btn--small" onClick={() => setReplay((r) => r + 1)}>
              {t('editor.replay')}
            </button>
          )}
        </>
      ),
    },
    {
      key: 'decor',
      render: () => (
        <DecorEditor
          decor={c.decor}
          logo={c.logo}
          onDecor={(decor) => setC({ decor })}
          onLogo={(logo) => setC({ logo })}
          upload={async (f) => {
            try {
              return await backend.uploadImage(invite.id, f, { transparent: true })
            } catch {
              setNote(t('editor.uploadError'))
              return null
            }
          }}
        />
      ),
    },
    {
      key: 'cover',
      render: () => (
        <>
          <div className="fld">
            <span className="fld__label">{t('editor.cover.photo')}</span>
            {c.cover.photo ? (
              <div className="ed-media">
                <img src={c.cover.photo} alt="" />
                <button type="button" className="btn btn--small" onClick={() => setC({ cover: { ...c.cover, photo: '' } })}>
                  {t('common.remove')}
                </button>
              </div>
            ) : (
              <UploadButton label={t('editor.cover.upload')} accept="image/*,video/mp4" onFile={(f) => upload(f, (photo) => setC({ cover: { ...c.cover, photo } }))} testId="cover-photo" />
            )}
            <p className="fld__hint">{t('editor.cover.photoHint')}</p>
          </div>
          {c.cover.photo && (
            <Choice<'framed' | 'full'>
              label={t('editor.photoFx.cover')}
              value={c.cover.frame || (findTemplate(draft.templateId)?.art ? 'framed' : 'full')}
              onChange={(frame) => setC({ cover: { ...c.cover, frame } })}
              columns={2}
              options={[
                { value: 'framed', label: t('editor.photoFx.coverFramed'), hint: t('editor.photoFx.coverFramedHint') },
                { value: 'full', label: t('editor.photoFx.coverFull'), hint: t('editor.photoFx.coverFullHint') },
              ]}
            />
          )}
          <Choice<PhotoTone>
            label={t('editor.photoFx.tone')}
            value={c.photoTone}
            onChange={(photoTone) => setC({ photoTone })}
            columns={4}
            options={PHOTO_TONES.map((v) => ({ value: v, label: t(`editor.photoFx.tones.${v}`) }))}
          />
          <p className="fld__hint">{t('editor.photoFx.toneHint')}</p>
          <Field
            label={t('editor.cover.phrase')}
            value={c.cover.phrase}
            onChange={(phrase) => setC({ cover: { ...c.cover, phrase } })}
            placeholder={t(`invite.cover.phrase.${invite.category}`)}
            hint={t('editor.emptyDefault')}
          />
          <Field label={t('editor.cover.parents')} value={c.cover.parents} onChange={(parents) => setC({ cover: { ...c.cover, parents } })} />
          <Field label={t('editor.cover.celebrating')} value={c.cover.celebrating} onChange={(celebrating) => setC({ cover: { ...c.cover, celebrating } })} hint={t('editor.cover.celebratingHint')} />
          <Area label={t('editor.cover.quote')} value={c.cover.quote} onChange={(quote) => setC({ cover: { ...c.cover, quote } })} />
          <div className="fld">
            <label className="fld__label" htmlFor="ed-cover-scale">
              {t('editor.cover.scale')} · {Math.round(c.layout.coverScale * 100)}%
            </label>
            <input
              id="ed-cover-scale"
              type="range"
              min={0.8}
              max={1.3}
              step={0.05}
              value={c.layout.coverScale}
              onChange={(e) => setC({ layout: { ...c.layout, coverScale: Number(e.target.value) } })}
            />
          </div>
          <Choice<'names' | 'initials'>
            label={t('editor.cover.show')}
            value={c.cover.show}
            onChange={(show) => setC({ cover: { ...c.cover, show } })}
            columns={2}
            options={[
              { value: 'names', label: t('editor.cover.showNames') },
              { value: 'initials', label: t('editor.cover.showInitials') },
            ]}
          />
        </>
      ),
    },
    {
      key: 'order',
      render: () => (
        <>
          <Toggle label={t('editor.order.numbered')} checked={c.layout.numbered} onChange={(numbered) => setC({ layout: { ...c.layout, numbered } })} />
          <ol className="ed-order">
            {c.sections.order.map((s, i) => {
              const hidden = c.sections.hidden.includes(s)
              const move = (dir: -1 | 1) => {
                const order = [...c.sections.order]
                const j = i + dir
                if (j < 0 || j >= order.length) return
                ;[order[i], order[j]] = [order[j], order[i]]
                setC({ sections: { ...c.sections, order } })
              }
              return (
                <li key={s} className={hidden ? 'is-hidden' : ''}>
                  <span>{sec(s)}</span>
                  <button type="button" onClick={() => move(-1)} disabled={i === 0} aria-label={t('editor.order.up')}>
                    ↑
                  </button>
                  <button type="button" onClick={() => move(1)} disabled={i === c.sections.order.length - 1} aria-label={t('editor.order.down')}>
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setC({
                        sections: { ...c.sections, hidden: hidden ? c.sections.hidden.filter((x) => x !== s) : [...c.sections.hidden, s as SectionId] },
                      })
                    }
                  >
                    {hidden ? t('editor.order.show') : t('editor.order.hide')}
                  </button>
                </li>
              )
            })}
          </ol>
        </>
      ),
    },
    {
      key: 'countdown',
      render: () => (
        <>
          <Field
            label={t('editor.countdown.title')}
            value={c.countdown.title}
            onChange={(title) => setC({ countdown: { ...c.countdown, title } })}
            placeholder={t('invite.countdown.title')}
            hint={t('editor.emptyDefault')}
          />
          <Field label={t('editor.countdown.phrase')} value={c.countdown.phrase} onChange={(phrase) => setC({ countdown: { ...c.countdown, phrase } })} />
        </>
      ),
    },
    {
      key: 'story',
      render: () => (
        <>
          {c.story.photo ? (
            <div className="ed-media">
              <img src={c.story.photo} alt="" />
              <button type="button" className="btn btn--small" onClick={() => setC({ story: { ...c.story, photo: '' } })}>
                {t('common.remove')}
              </button>
            </div>
          ) : (
            <UploadButton label={t('editor.story.upload')} accept="image/*" onFile={(f) => upload(f, (photo) => setC({ story: { ...c.story, photo } }))} testId="story-photo" />
          )}
          {c.story.photo && (
            <Choice<PhotoFrame>
              label={t('editor.photoFx.frame')}
              value={c.story.frame}
              onChange={(frame) => setC({ story: { ...c.story, frame } })}
              columns={3}
              options={PHOTO_FRAMES.map((v) => ({ value: v, label: t(`editor.photoFx.frames.${v}`) }))}
            />
          )}
          <Area label={t('editor.story.text')} value={c.story.text} onChange={(text) => setC({ story: { ...c.story, text } })} rows={5} hint={t('editor.story.hint')} />
          <Choice<'center' | 'left'>
            label={t('editor.story.align')}
            value={c.story.align}
            onChange={(align) => setC({ story: { ...c.story, align } })}
            columns={2}
            options={[
              { value: 'center', label: t('editor.story.alignCenter') },
              { value: 'left', label: t('editor.story.alignLeft') },
            ]}
          />
        </>
      ),
    },
    {
      key: 'venues',
      render: () => (
        <>
          <Field label={t('editor.venues.title')} value={c.venuesTitle} onChange={(venuesTitle) => setC({ venuesTitle })} placeholder={t('invite.venues.title')} />
          <h4 className="ed-sub">{t('invite.venues.ceremony')}</h4>
          {venue('ceremony')}
          <Toggle label={t('wizard.places.reception')} checked={c.venues.reception.enabled} onChange={(enabled) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, enabled } } })} />
          {c.venues.reception.enabled ? (
            venue('reception')
          ) : (
            <Field
              label={`${t('wizard.places.time')} (${t('invite.venues.reception')})`}
              type="time"
              value={c.venues.reception.time}
              onChange={(time) => setC({ venues: { ...c.venues, reception: { ...c.venues.reception, time } } })}
            />
          )}
          <Area label={t('wizard.places.notes')} value={c.venues.notes} onChange={(notes) => setC({ venues: { ...c.venues, notes } })} hint={t('editor.venues.notesHint')} />
        </>
      ),
    },
    {
      key: 'stays',
      render: () => (
        <ListEditor
          items={c.stays}
          onChange={(stays) => setC({ stays })}
          blank={{ name: '', description: '', link: '' }}
          addLabel={t('editor.stays.add')}
          hint={t('editor.stays.hint')}
          render={(s, put) => (
            <>
              <Field label={t('editor.stays.name')} value={s.name} onChange={(name) => put({ name })} />
              <Area label={t('editor.stays.description')} value={s.description} onChange={(description) => put({ description })} />
              <Field label={t('editor.stays.link')} type="url" value={s.link} onChange={(link) => put({ link })} />
              <Field label={t('editor.stays.deadline')} type="date" value={s.deadline ?? ''} onChange={(deadline) => put({ deadline })} hint={t('editor.stays.deadlineHint')} />
            </>
          )}
        />
      ),
    },
    {
      key: 'program',
      render: () => (
        <>
          <Choice<ProgramStyle>
            label={t('editor.program.style')}
            value={c.program.style}
            onChange={(style) => setC({ program: { ...c.program, style } })}
            columns={2}
            options={PROGRAM_STYLES.map((v) => ({ value: v, label: t(`editor.program.styles.${v}`) }))}
          />
          <Field label={t('editor.program.sectionTitle')} value={c.program.title} onChange={(title) => setC({ program: { ...c.program, title } })} placeholder={t('invite.program.title')} />
          <Field label={t('editor.program.eyebrow')} value={c.program.eyebrow} onChange={(eyebrow) => setC({ program: { ...c.program, eyebrow } })} hint={t('editor.program.eyebrowHint')} />
          <ListEditor
            items={c.program.items}
            onChange={(items) => setC({ program: { ...c.program, items } })}
            blank={{ time: '', kind: 'other' as MomentKind, title: '', description: '' }}
            addLabel={t('editor.program.add')}
            render={(m, put) => (
              <>
                <div className="wiz__row">
                  <Field label={t('wizard.places.time')} type="time" value={m.time} onChange={(time) => put({ time })} />
                  <div className="fld">
                    <label className="fld__label">{t('editor.program.kind')}</label>
                    <select className="fld__input" value={m.kind} onChange={(e) => put({ kind: e.target.value as MomentKind })}>
                      {MOMENT_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {t(`invite.moments.${k}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Field label={t('editor.program.title')} value={m.title} onChange={(title) => put({ title })} placeholder={t(`invite.moments.${m.kind}`)} />
                <Field label={t('editor.program.description')} value={m.description} onChange={(description) => put({ description })} />
              </>
            )}
          />
        </>
      ),
    },
    {
      key: 'dress',
      render: () => (
        <>
          <Field label={t('wizard.details.dressTitle')} value={c.dress.title} onChange={(title) => setC({ dress: { ...c.dress, title } })} placeholder={t('wizard.details.dressTitlePh')} />
          <Area label={t('wizard.details.dressNote')} value={c.dress.note} onChange={(note) => setC({ dress: { ...c.dress, note } })} />
          <ColorList label={t('wizard.details.colors')} colors={c.dress.colors} onChange={(colors) => setC({ dress: { ...c.dress, colors } })} hint={t('wizard.details.colorsHint')} />
          <div className="fld">
            <span className="fld__label">{t('editor.dress.photo')}</span>
            {c.dress.photo ? (
              <div className="ed-media">
                <img src={c.dress.photo} alt="" />
                <button type="button" className="btn btn--small" onClick={() => setC({ dress: { ...c.dress, photo: '' } })}>
                  {t('common.remove')}
                </button>
              </div>
            ) : (
              <UploadButton label={t('editor.dress.upload')} accept="image/*" onFile={(f) => upload(f, (photo) => setC({ dress: { ...c.dress, photo } }))} testId="dress-photo" />
            )}
          </div>
          {c.dress.photo && (
            <Choice<PhotoFrame>
              label={t('editor.photoFx.frame')}
              value={c.dress.frame}
              onChange={(frame) => setC({ dress: { ...c.dress, frame } })}
              columns={3}
              options={PHOTO_FRAMES.map((v) => ({ value: v, label: t(`editor.photoFx.frames.${v}`) }))}
            />
          )}
        </>
      ),
    },
    {
      key: 'gifts',
      render: () => (
        <>
          <Field label={t('editor.gifts.title')} value={c.gifts.title} onChange={(title) => setC({ gifts: { ...c.gifts, title } })} placeholder={t('invite.gifts.title')} />
          <Area label={t('editor.gifts.text')} value={c.gifts.text} onChange={(text) => setC({ gifts: { ...c.gifts, text } })} />
          <div className="wiz__row">
            <Field label={t('wizard.details.pix')} value={c.gifts.pixKey} onChange={(pixKey) => setC({ gifts: { ...c.gifts, pixKey } })} />
            <Field label={t('wizard.details.holder')} value={c.gifts.holder} onChange={(holder) => setC({ gifts: { ...c.gifts, holder } })} />
          </div>
          <GiftLinks links={c.gifts.links} onChange={(links) => setC({ gifts: { ...c.gifts, links } })} />
        </>
      ),
    },
    {
      key: 'rsvp',
      render: () => (
        <>
          <RsvpModeField value={c.rsvp} onChange={(rsvp) => setC({ rsvp })} included={invite.rsvpPaid} />
          {owesRsvp(preview) && (
            <p className="pg__warn">
              {t('rsvpAddon.owes', { price: formatRsvpPrice() })} <a href={paths.panel(invite.id, 'pagamento')}>{t('rsvpAddon.cta', { price: formatRsvpPrice() })}</a>
            </p>
          )}
          {c.rsvp.mode !== 'none' && (
            <>
              <Field label={t('editor.rsvp.title')} value={c.rsvp.title} onChange={(title) => setC({ rsvp: { ...c.rsvp, title } })} placeholder={t('invite.rsvp.title')} />
              <Field label={t('editor.rsvp.deadline')} type="date" value={c.rsvp.deadline} onChange={(deadline) => setC({ rsvp: { ...c.rsvp, deadline } })} />
            </>
          )}
          {c.rsvp.mode === 'celebrio' && (
            <>
              <p className="fld__hint">{t('editor.rsvp.intro')}</p>
              <Field label={t('editor.rsvp.thanks')} value={c.rsvp.thanks} onChange={(thanks) => setC({ rsvp: { ...c.rsvp, thanks } })} placeholder={t('invite.rsvp.thanks')} />
              <Toggle label={t('editor.rsvp.askMessage')} checked={c.rsvp.askMessage} onChange={(askMessage) => setC({ rsvp: { ...c.rsvp, askMessage } })} />
              {c.rsvp.askMessage && (
                <Field
                  label={t('editor.rsvp.messageLabel')}
                  value={c.rsvp.messageLabel}
                  onChange={(messageLabel) => setC({ rsvp: { ...c.rsvp, messageLabel } })}
                  placeholder={t(invite.category === 'casamento' ? 'invite.rsvp.messageWedding' : 'invite.rsvp.message')}
                />
              )}
              <h4 className="ed-sub">{t('editor.rsvp.extra')}</h4>
              <p className="fld__hint">{t('editor.rsvp.extraHint')}</p>
              {EXTRA_QUESTIONS.map((k) => (
                <LevelSelect key={k} label={t(`editor.rsvp.q.${k}`)} value={c.rsvp.questions[k]} onChange={(v) => setC({ rsvp: { ...c.rsvp, questions: { ...c.rsvp.questions, [k]: v } } })} />
              ))}
              <ListEditor
                items={c.rsvp.custom}
                onChange={(custom) => setC({ rsvp: { ...c.rsvp, custom } })}
                blank={{ id: '', label: '', level: 'optional' as AskLevel }}
                addLabel={t('editor.rsvp.customAdd')}
                render={(x, put) => (
                  <>
                    <Field label={t('editor.rsvp.customLabel')} value={x.label} onChange={(label) => put({ label, id: x.id || newId() })} maxLength={160} />
                    <LevelSelect label={t('editor.rsvp.level')} value={x.level} onChange={(level) => put({ level, id: x.id || newId() })} />
                  </>
                )}
              />
              <h4 className="ed-sub">{t('editor.rsvp.menu')}</h4>
              <p className="fld__hint">{t('editor.rsvp.menuHint')}</p>
              <ListEditor
                items={c.rsvp.menu}
                onChange={(menu) => setC({ rsvp: { ...c.rsvp, menu } })}
                blank={{ id: '', name: '', options: [] as string[] }}
                addLabel={t('editor.rsvp.menuAdd')}
                render={(m, put) => (
                  <>
                    <Field label={t('editor.rsvp.course')} value={m.name} onChange={(name) => put({ name, id: m.id || newId() })} placeholder={t('editor.rsvp.coursePh')} maxLength={80} />
                    <Area
                      label={t('editor.rsvp.options')}
                      value={m.options.join('\n')}
                      onChange={(v) => put({ options: v.split('\n').slice(0, 12), id: m.id || newId() })}
                      rows={3}
                      hint={t('editor.rsvp.optionsHint')}
                    />
                  </>
                )}
              />
            </>
          )}
        </>
      ),
    },
    {
      key: 'faq',
      render: () => {
        const presets = [
          { q: 'Tem estacionamento no local?', a: 'Sim, o local conta com estacionamento para os convidados.' },
          { q: 'Posso levar acompanhante?', a: 'Os nomes convidados estão indicados no seu convite.' },
          { q: 'Qual o horário de término da festa?', a: 'A celebração segue até as 02h.' },
          { q: 'Há opções de hospedagem por perto?', a: 'Sim, deixamos nossas sugestões na seção de hospedagem acima.' },
        ]
        return (
          <>
            <div className="chips__row" style={{ marginBottom: '0.6rem' }}>
              {presets.map((p) => (
                <button
                  key={p.q}
                  type="button"
                  className="chip"
                  onClick={() => {
                    if (!c.faq.some((f) => f.q === p.q)) setC({ faq: [...c.faq, p] })
                  }}
                >
                  + {p.q}
                </button>
              ))}
            </div>
            <ListEditor
              items={c.faq}
              onChange={(faq) => setC({ faq })}
              blank={{ q: '', a: '' }}
              addLabel={t('editor.faq.add')}
              render={(f, put) => (
                <>
                  <Field label={t('editor.faq.q')} value={f.q} onChange={(q) => put({ q })} />
                  <Area label={t('editor.faq.a')} value={f.a} onChange={(a) => put({ a })} />
                </>
              )}
            />
          </>
        )
      },
    },
    {
      key: 'photos',
      render: () => (
        <>
          <Toggle
            label={t('editor.photos.enable', { price: formatPhotosPrice() })}
            hint={t('editor.photos.enableHint', { price: formatPhotosPrice() })}
            checked={Boolean(c.photos.enabled)}
            onChange={(enabled) => setC({ photos: { ...c.photos, enabled } })}
          />
          {c.photos.enabled && (
            <>
              <p className="fld__hint">{t('editor.photos.hint')}</p>
              <Field label={t('editor.photos.before')} value={c.photos.before} onChange={(before) => setC({ photos: { ...c.photos, before } })} placeholder={t('invite.photos.before')} />
              <Field label={t('editor.photos.after')} value={c.photos.after} onChange={(after) => setC({ photos: { ...c.photos, after } })} placeholder={t('invite.photos.after')} />
            </>
          )}
        </>
      ),
    },
    {
      key: 'footer',
      render: () => (
        <>
          <Field label={t('wizard.details.closing')} value={c.footer.message} onChange={(message) => setC({ footer: { ...c.footer, message } })} placeholder={t('invite.footer.message')} />
          <Field label={t('wizard.details.contactField')} value={c.footer.contact} onChange={(contact) => setC({ footer: { ...c.footer, contact } })} />
          <div className="fld">
            <span className="fld__label">{t('editor.footer.media')}</span>
            {c.footer.media ? (
              <div className="ed-media">
                {/^data:video|\.(mp4|webm)(\?|$)/i.test(c.footer.media) ? <video src={c.footer.media} muted /> : <img src={c.footer.media} alt="" />}
                <button type="button" className="btn btn--small" onClick={() => setC({ footer: { ...c.footer, media: '' } })}>
                  {t('common.remove')}
                </button>
              </div>
            ) : (
              <UploadButton label={t('editor.footer.upload')} accept="image/*,video/mp4" onFile={(f) => upload(f, (media) => setC({ footer: { ...c.footer, media } }))} testId="footer-media" />
            )}
            <p className="fld__hint">{t('editor.footer.mediaHint')}</p>
          </div>
        </>
      ),
    },
  ]

  return (
    <div className="ed">
      <div className="ed__form">
        <div className="ed__head">
          <h1 className="pnl__h1">{t('panel.nav.convite')}</h1>
          <input className="fld__input ed__search" type="search" placeholder={t('editor.search')} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t('editor.search')} />
        </div>
        {!query && (
          <div className="ed__groups" role="tablist" aria-label={t('panel.nav.convite')}>
            {EDITOR_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={group === g.id}
                className="chip"
                aria-pressed={group === g.id}
                onClick={() => {
                  setGroup(g.id)
                  follow(g.keys[0])
                }}
              >
                {t(`editor.groups.${g.id}`)}
              </button>
            ))}
          </div>
        )}
        {panels
          .filter((p) => INVITE_TRANSLATION || p.key !== 'languages')
          .filter((p) => (query ? match(sec(p.key)) : EDITOR_GROUPS.find((g) => g.id === group)!.keys.includes(p.key)))
          // na ordem do grupo, e não na ordem em que as seções estão escritas acima
          .sort((a, b) => PANEL_ORDER.indexOf(a.key) - PANEL_ORDER.indexOf(b.key))
          .map((p, i) => (
            <Panel key={p.key} title={sec(p.key)} defaultOpen={i === 0 || Boolean(query)} onToggle={(open) => open && follow(p.key)}>
              <div className="acc__follow" onFocusCapture={() => follow(p.key)} onPointerDownCapture={() => follow(p.key)}>
                {p.render()}
              </div>
            </Panel>
          ))}
        <p className="fld__hint ed__help">{t('editor.help')}</p>
      </div>
      <aside className="ed__preview">
        <LivePhone
          footer={
            <div className="livephone__actions">
              <a href={paths.preview(invite.id)} target="_blank" rel="noopener" className="btn btn--small">
                {t('editor.fullscreen')}
              </a>
            </div>
          }
        >
          <InviteView invite={preview} guest={null} lang={previewLang} onLangChange={setPreviewLang} mode="editor" replayKey={replay} focus={focus} />
        </LivePhone>
      </aside>
      <div className="ed__bar">
        {note && <span className="ed__note">{note}</span>}
        {status === 'error' && <span className="ed__note ed__note--err">{t('common.error')}</span>}
        <span className="pnl__spacer" />
        <a href={paths.preview(invite.id)} target="_blank" rel="noopener" className="btn btn--small">
          {t('editor.preview')}
        </a>
        <button type="button" className="btn btn--primary btn--small" onClick={save} disabled={status === 'saving' || (!dirty && status !== 'error')}>
          {status === 'saving' ? t('common.saving') : status === 'saved' ? t('common.saved') : t('common.save')}
        </button>
      </div>
    </div>
  )
}

function UploadButton({ label, accept, onFile, testId }: { label: string; accept: string; onFile: (f: File | undefined) => void | Promise<void>; testId?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button type="button" className="btn btn--small" disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? '…' : label}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        data-testid={testId}
        onChange={async (e) => {
          setBusy(true)
          await onFile(e.target.files?.[0])
          setBusy(false)
          e.target.value = ''
        }}
      />
    </>
  )
}

function ListEditor<T>({
  items,
  onChange,
  blank,
  render,
  addLabel,
  hint,
}: {
  items: T[]
  onChange: (v: T[]) => void
  blank: T
  render: (item: T, put: (p: Partial<T>) => void) => React.ReactNode
  addLabel: string
  hint?: string
}) {
  const t = useT()
  return (
    <div className="ed-list">
      {hint && <p className="fld__hint">{hint}</p>}
      {items.map((it, i) => (
        <div key={i} className="ed-list__item">
          <div className="ed-list__head">
            <span>#{i + 1}</span>
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              {t('common.remove')}
            </button>
          </div>
          {render(it, (p) => onChange(items.map((x, j) => (j === i ? { ...x, ...p } : x))))}
        </div>
      ))}
      <button type="button" className="btn btn--small" onClick={() => onChange([...items, { ...blank }])}>
        + {addLabel}
      </button>
    </div>
  )
}

/** Revisão das traduções automáticas: o casal pode ajustar qualquer frase */
function TranslationReview({ draft, baseLang, onChange }: { draft: Draft; baseLang: Lang; onChange: (t: Invite['translations']) => void }) {
  const t = useT()
  const targets = draft.languages.filter((l) => l !== baseLang)
  const [lang, setLang] = useState<Lang | ''>(targets[0] ?? '')
  const entries = translatableEntries(draft.content)
  if (!targets.length) return null
  const active = (targets.includes(lang as Lang) ? lang : targets[0]) as Lang
  const tr = draft.translations[active] ?? {}
  return (
    <div className="ed-tr">
      <div className="ed-tr__head">
        <span className="fld__label">{t('editor.languages.review')}</span>
        <LanguageSwitcher only={targets} value={active} onChange={setLang} compact={false} />
      </div>
      {!entries.length && <p className="fld__hint">{t('editor.languages.nothing')}</p>}
      {entries.map(([path, text]) => (
        <div key={path} className="ed-tr__row">
          <p className="ed-tr__src">{text}</p>
          <textarea
            className="fld__input"
            rows={2}
            value={tr[path] ?? ''}
            placeholder={t('editor.languages.pending')}
            onChange={(e) => onChange({ ...draft.translations, [active]: { ...tr, [path]: e.target.value } })}
          />
        </div>
      ))}
    </div>
  )
}
