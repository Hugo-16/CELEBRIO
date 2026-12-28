import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode } from 'react'
import { CornerFlourish, LilyDivider, RingsLine } from '../../components/Ornaments'
import { Countdown, eventInstant } from '../../components/Countdown'
import { findFont, loadFont } from '../../content/fonts'
import { PhoneScrollbar } from '../../components/PhoneScrollbar'
import { openingKind, openingLabel } from './openings'
import { InteractiveFloralCurtain } from '../../components/floral-curtain/InteractiveFloralCurtain'
import { FloralMonogram } from '../../components/floral-curtain/FloralMonogram'
import { findTemplate, themes, type ArtPieces, type InviteTemplate } from '../../content/templates'
import { Ornament } from '../../components/Ornament'
import { MomentIcon } from '../../components/MomentIcon'
import { LanguageSwitcher } from '../../components/LanguageSwitcher'
import { INVITE_TRANSLATION, siteConfig } from '../../config/site'
import { formatDate, useT, type Lang } from '../../i18n'
import { localizedText } from '../translation'
import { TEXT_ROLES, type DecorSlot, type PhotoFrame, type Guest, type PublicInvite, type RsvpResponse, type SectionId } from '../backend/types'
import { Envelope } from './Envelope'
import { ArtCover, VideoOpening } from './VideoOpening'
import { RsvpForm } from './RsvpForm'
import { GuestPhotos } from './GuestPhotos'
import { safeContent } from './safeContent'
import './invite.css'

export type InviteViewMode = 'live' | 'preview' | 'editor'

type Props = {
  invite: PublicInvite['invite']
  guest: Guest | null
  lang: Lang
  onLangChange: (l: Lang) => void
  mode: InviteViewMode
  /** no editor: mostrar o envelope de novo ("Ver a abertura") */
  replayKey?: number
  onSubmitRsvp?: (r: RsvpResponse, label?: string) => Promise<void>
  onUploadPhoto?: (file: File, by: string) => Promise<void>
  loadPhotos?: () => Promise<{ url: string; by: string }[]>
  banner?: ReactNode
  /** mudo controlado de fora (botão de som acima do celular da página inicial) */
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
  /** no editor: rola a prévia até a parte que está sendo editada (data-sec; n muda a cada pedido) */
  focus?: { sec: string; n: number }
}

const NAV: { id: string; key: string }[] = [
  { id: 'inicio', key: 'invite.nav.home' },
  { id: 'local', key: 'invite.nav.venue' },
  { id: 'confirmar', key: 'invite.nav.rsvp' },
  { id: 'fotos', key: 'invite.nav.photos' },
]

/** peças geradas do modelo (quando há): trocam os ornamentos SVG por imagens */
const Pieces = createContext<ArtPieces | undefined>(undefined)
/** escolhas do casal por ornamento: '' = do modelo, 'hide' = esconder, senão a imagem enviada */
const Decor = createContext<Partial<Record<DecorSlot, string>>>({})

function DecorImg({ src, className }: { src: string; className: string }) {
  return <img src={src} alt="" aria-hidden="true" className={`${className} iv-decor`} />
}

function Divider() {
  const p = useContext(Pieces)
  const d = useContext(Decor).divider
  if (d === 'hide') return null
  if (d) return <DecorImg src={d} className="iv-divider iv-divider--art" />
  return p?.divider ? <img src={p.divider} alt="" aria-hidden="true" className="iv-divider iv-divider--art" /> : <LilyDivider className="iv-divider" />
}

function Corners() {
  const p = useContext(Pieces)
  const d = useContext(Decor).corners
  if (d === 'hide') return null
  if (d)
    return (
      <>
        <DecorImg src={d} className="iv-corner iv-corner--l iv-corner--art" />
        <DecorImg src={d} className="iv-corner iv-corner--r iv-corner--art" />
      </>
    )
  if (p?.corner)
    return (
      <>
        <img src={p.corner} alt="" aria-hidden="true" className="iv-corner iv-corner--l iv-corner--art" />
        <img src={p.corner} alt="" aria-hidden="true" className="iv-corner iv-corner--r iv-corner--art" />
      </>
    )
  return (
    <>
      <CornerFlourish className="iv-corner iv-corner--l" />
      <CornerFlourish side="right" className="iv-corner iv-corner--r" />
    </>
  )
}

function Rings() {
  const p = useContext(Pieces)
  const d = useContext(Decor).rings
  if (d === 'hide') return null
  if (d) return <DecorImg src={d} className="iv-rings iv-rings--art" />
  return p?.rings ? <img src={p.rings} alt="" aria-hidden="true" className="iv-rings iv-rings--art" /> : <RingsLine className="iv-rings" />
}

const sectionAnchor: Partial<Record<SectionId, string>> = { venues: 'local', rsvp: 'confirmar', photos: 'fotos' }

/** Convite que o convidado abre no celular (também usado na prévia do editor) */
export function InviteView({ invite, guest, lang, onLangChange, mode, replayKey = 0, onSubmitRsvp, onUploadPhoto, loadPhotos, banner, muted: mutedProp, onMutedChange, focus }: Props) {
  const t = useT(lang)
  const c = useMemo(() => safeContent(invite.content), [invite.content])
  const template: InviteTemplate | undefined = findTemplate(invite.templateId)
  const theme = themes[c.palette] ?? themes.creme
  const L = useCallback((path: string, original: string) => localizedText(invite, lang, path, original), [invite, lang])
  const art = template?.art
  const kind = openingKind(c.envelope, template)
  // vídeo e glicínias ficam por cima da capa até sumirem
  const layered = kind === 'video' || kind === 'glicinias'
  const [opened, setOpened] = useState(kind === 'none' || mode === 'editor')
  // vídeo ou glicínias: a abertura fica montada um pouco depois de `opened`, cobrindo a capa até sumir
  const [videoOpening, setVideoOpening] = useState(!opened && layered)
  const scroller = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('inicio')
  const [activeSec, setActiveSec] = useState('inicio')
  const [menuOpen, setMenuOpen] = useState(false)

  // capa interativa Dia / Noite: abre sempre no modo Dia por padrão, alternável no botão Sol / Lua
  const [scene, setScene] = useState<'day' | 'night'>('day')

  // "Ver a abertura" no editor (replayKey) ou pelo botão do próprio convite
  const [localReplay, setLocalReplay] = useState(0)
  const replay = replayKey + localReplay
  const canReplay = kind !== 'none'
  useEffect(() => {
    if (replay > 0 && kind !== 'none') {
      setOpened(false)
      setVideoOpening(layered)
      scroller.current?.scrollTo({ top: 0 })
    }
  }, [replay, kind, layered])
  // editor: mexer na abertura (tipo, cor, texto) mostra o convite fechado de novo
  const openingKey = JSON.stringify(c.envelope)
  const openingSeen = useRef(openingKey)
  useEffect(() => {
    if (openingSeen.current === openingKey) return
    openingSeen.current = openingKey
    if (mode !== 'editor') return
    if (kind === 'none') {
      setOpened(true)
      setVideoOpening(false)
    } else if (opened) setLocalReplay((r) => r + 1)
  }, [openingKey, mode, kind, opened])

  // capa com muito texto: reserva o lugar do "role" e, se não couber na tela, cresce, sem cortar nada
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    const content = el.querySelector<HTMLElement>('.iv-cover__content')!
    const set = () => {
      // altura que sobra para o texto centralizado sem encostar no "role" (em rem, das medidas do CSS)
      const pads = 15.3 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      content.parentElement!.toggleAttribute('data-tall', content.offsetHeight + pads > el.clientHeight)
    }
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    ro.observe(content)
    return () => ro.disconnect()
  }, [])

  // revela os blocos ao rolar (dentro do próprio convite, que é quem rola)
  useEffect(() => {
    if (!opened) return
    const root = scroller.current
    if (!root) return
    const els = root.querySelectorAll<HTMLElement>('[data-iv-reveal]')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { root, rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    // marca a seção atual na barra inferior
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const d = (e.target as HTMLElement).dataset
          if (d.nav) setActive(d.nav)
          if (d.sec) setActiveSec(d.sec)
        }),
      { root, rootMargin: '-45% 0px -50% 0px' },
    )
    root.querySelectorAll<HTMLElement>('[data-nav], [data-sec]').forEach((el) => spy.observe(el))
    return () => {
      io.disconnect()
      spy.disconnect()
    }
  }, [opened, c, lang])

  const goTo = (id: string) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-nav="${id}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // menu lateral: leva a qualquer seção do convite
  const goSec = (id: string) => {
    setMenuOpen(false)
    const el = scroller.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  // editor: a prévia acompanha a seção que está sendo editada, sem mexer na rolagem da página
  useEffect(() => {
    const root = scroller.current
    if (!focus || !root) return
    if (focus.sec === 'abertura') {
      setLocalReplay((r) => r + 1)
      return
    }
    // saiu da abertura para outra parte: mostra o convite aberto
    setOpened(true)
    setVideoOpening(false)
    const el = root.querySelector<HTMLElement>(`[data-sec="${focus.sec}"]`)
    if (!el) return
    const box = root.getBoundingClientRect()
    const scale = root.clientHeight ? box.height / root.clientHeight : 1 // o celular pode estar reduzido
    const top = root.scrollTop + (el.getBoundingClientRect().top - box.top) / (scale || 1)
    root.scrollTo({ top: Math.max(0, top - 8), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [focus])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const ty = c.typography
  const fontOf = (r: keyof typeof ty) => findFont(ty[r].font)?.stack ?? ''
  useEffect(() => {
    for (const r of TEXT_ROLES) void loadFont(ty[r].font)
  }, [ty])
  const tyClass = [ty.names.font && 'iv--tf-names', ty.names.color && 'iv--tc-names', ty.titles.font && 'iv--tf-titles', ty.titles.color && 'iv--tc-titles'].filter(Boolean).join(' ')

  // música: o toque que abre o convite (ou o primeiro toque, sem abertura) é o
  // que libera o som no navegador. Quem pausou não é forçado a ouvir de novo.
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  // mudo escolhido pelo convidado na clave de sol (vale até antes de abrir o convite)
  const [ownMuted, setOwnMuted] = useState(false)
  const muted = mutedProp ?? ownMuted
  const outerMuted = useRef(mutedProp)
  const setMuted = (m: boolean) => {
    if (mutedProp === undefined) setOwnMuted(m)
    outerMuted.current = m // mudança feita pela clave: o efeito de baixo não repete o play/pause
    onMutedChange?.(m)
  }
  const [everPlayed, setEverPlayed] = useState(false)
  const musicStarted = useRef(false)
  // o convidado já tocou no convite: o navegador libera o som a partir daqui
  const tapped = useRef(false)
  const startMusicOnTap = (e: ReactMouseEvent) => {
    const a = audio.current
    if (!a || musicStarted.current || mode === 'editor') return
    if ((e.target as HTMLElement).closest('.iv-music')) return
    tapped.current = true
    if (muted) return
    musicStarted.current = true
    a.play().catch(() => {
      musicStarted.current = false
    })
  }
  /**
   * Clave de sol: aparece desde o convite fechado. Antes de abrir, só liga ou
   * desliga o mudo (a música começa no toque que abre); depois, toca ou pausa.
   */
  const toggleMusic = () => {
    const a = audio.current
    if (!a) return
    if (!muted) {
      setMuted(true)
      a.pause()
      return
    }
    setMuted(false)
    if (opened || tapped.current || musicStarted.current) {
      musicStarted.current = true
      void a.play().catch(() => setPlaying(false))
    }
  }
  // som ligado ou desligado pelo botão de fora do convite: obedece na hora
  // (o clique nesse botão também libera o som no navegador)
  useEffect(() => {
    if (mutedProp === undefined || mutedProp === outerMuted.current) return
    const was = outerMuted.current
    outerMuted.current = mutedProp
    const a = audio.current
    if (!a || mode === 'editor') return
    if (mutedProp) {
      a.pause()
    } else if (was !== undefined) {
      musicStarted.current = true
      void a.play().catch(() => {
        musicStarted.current = false
        setPlaying(false)
      })
    }
  }, [mutedProp, mode])
  // aba em segundo plano: pausa, e volta a tocar quando o convidado voltar
  useEffect(() => {
    if (!c.music.custom) return
    let resume = false
    const onVis = () => {
      const a = audio.current
      if (!a) return
      if (document.hidden) {
        resume = !a.paused
        a.pause()
      } else if (resume) {
        resume = false
        void a.play().catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [c.music.custom])

  const names = c.names.filter(Boolean)
  const visible = c.sections.order.filter((s) => !c.sections.hidden.includes(s))
  const style = {
    '--iv-cover-scale': c.layout.coverScale,
    '--iv-band-dark': c.colors.accent || theme.accent,
    '--iv-paper': c.colors.paper || theme.paper,
    '--iv-ink': c.colors.ink || theme.ink,
    '--iv-accent': c.colors.accent || theme.accent,
    '--iv-soft': c.colors.soft || theme.soft,
    '--iv-backdrop': c.colors.soft || theme.backdrop,
    // fonte e cor escolhidas pelo casal para cada tipo de texto (vazio = do modelo)
    ...(fontOf('body') && { '--iv-serif': fontOf('body') }),
    ...(ty.body.color && { '--iv-ink': ty.body.color }),
    ...(fontOf('names') && { '--iv-names-font': fontOf('names') }),
    ...(ty.names.color && { '--iv-names-color': ty.names.color }),
    ...(fontOf('titles') && { '--iv-titles-font': fontOf('titles') }),
    ...(ty.titles.color && { '--iv-titles-color': ty.titles.color }),
    ...(art?.pieces?.paper && { '--iv-paper-tex': `url(${art.pieces.paper})` }),
    ...(art?.pieces?.linen && { '--iv-linen-tex': `url(${art.pieces.linen})` }),
    ...(art?.pieces?.torn && { '--iv-torn-tex': `url(${art.pieces.torn})` }),
    ...(art?.pieces?.countdownPaper && { '--iv-count-tex': `url(${art.pieces.countdownPaper})` }),
  } as CSSProperties

  // casal da ilustração: escolhe a variação disponível para o modelo
  const coupleMap = {
    mixed: art?.pieces?.couple,
    mixedCurly: art?.pieces?.coupleMixedCurly,
    mixedAfroStraight: art?.pieces?.coupleMixedAfroStraight,
    mixedStraightCurly: art?.pieces?.coupleMixedStraightCurly,
    brides: art?.pieces?.coupleBrides,
    grooms: art?.pieces?.coupleGrooms,
  }
  const coupleArt = coupleMap[c.couple] ?? art?.pieces?.couple

  // confirmação: formulário da Celebrio (só para os convidados se o adicional foi
  // pago; no editor e no rascunho aparece como prévia), botão para um site de fora ou nada
  const rsvpKind =
    c.rsvp.mode === 'link' ? (c.rsvp.link ? 'link' : '') : c.rsvp.mode === 'celebrio' && (invite.rsvpPaid || mode === 'editor' || (mode === 'preview' && !invite.paid)) ? 'form' : ''

  let n = 0
  const num = () => (c.layout.numbered ? String(++n).padStart(2, '0') : '')

  const look = template?.look
  const laceDefault = look?.photoFrame === 'lace'

  const sections: Record<SectionId, () => ReactNode> = {
    countdown: () =>
      c.date ? (
        <CountdownSection
          key="countdown"
          date={c.date}
          time={c.venues.ceremony.time || c.program.items.find((i) => i.time)?.time || ''}
          title={L('countdown.title', c.countdown.title) || t('invite.countdown.title')}
          phrase={L('countdown.phrase', c.countdown.phrase)}
          monogram={look?.countdown === 'solid-monogram' ? names.map((x) => x[0]).join(' & ') : ''}
          solid={look?.countdown === 'solid-monogram'}
          t={t}
          lang={lang}
        />
      ) : null,
    story: () =>
      c.story.photo || c.story.text ? (
        <section key="story" className={`iv-sec iv-story iv-story--${c.story.align === 'left' ? 'left' : 'center'}`}>
          {c.story.photo && <CouplePhoto src={c.story.photo} frame={c.story.frame} defaultLace={laceDefault} laceImg={art?.pieces?.photoLaceFrame} className="iv-story__photo" />}
          {c.story.text && (
            <p className="iv-story__text" data-iv-reveal>
              {L('story.text', c.story.text)}
            </p>
          )}
        </section>
      ) : null,
    venues: () => {
      const v = c.venues
      if (!v.ceremony.name && !v.reception.name) return null
      return (
        <section key="venues" className="iv-sec" data-nav="local">
          {art?.pieces?.venueIcon && <img src={art.pieces.venueIcon} alt="" aria-hidden="true" className="iv-sec-icon iv-sec-icon--venue" data-iv-reveal />}
          <Heading num={num()} title={L('venuesTitle', c.venuesTitle) || t('invite.venues.title')} />
          {art?.pieces?.venueFrame && <img src={art.pieces.venueFrame} alt="" aria-hidden="true" className="iv-venue-frame" data-iv-reveal />}
          <Venue label={t('invite.venues.ceremony')} v={v.ceremony} mapLabel={t('invite.venues.map')} />
          {v.reception.enabled && v.reception.name ? (
            <Venue label={t('invite.venues.reception')} v={v.reception} mapLabel={t('invite.venues.map')} />
          ) : v.reception.time ? (
            <article className="iv-venue" data-iv-reveal>
              <p className="iv-eyebrow">{t('invite.venues.reception')}</p>
              <p className="iv-venue__meta">
                <strong>{v.reception.time}</strong>
              </p>
            </article>
          ) : null}
          {v.notes && <Notes text={L('venues.notes', v.notes)} />}
        </section>
      )
    },
    stays: () =>
      c.stays.length ? (
        <section key="stays" className="iv-sec">
          {art?.pieces?.staysIcon && <img src={art.pieces.staysIcon} alt="" aria-hidden="true" className="iv-sec-icon iv-sec-icon--stays" data-iv-reveal />}
          <Heading num={num()} title={t('invite.stays.title')} />
          <div className="iv-stays">
            {c.stays.map((s, i) => (
              <article key={i} className="iv-card" data-iv-reveal>
                <h4>{s.name}</h4>
                {s.description && <p>{L(`stays.${i}.description`, s.description)}</p>}
                {s.deadline && <p className="iv-card__deadline">{t('invite.stays.deadline', { date: formatDate(s.deadline, lang, { day: 'numeric', month: 'long' }) })}</p>}
                {s.link && (
                  <a href={s.link} target="_blank" rel="noopener noreferrer" className="iv-link">
                    {t('invite.stays.book')} →
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      ) : null,
    program: () => {
      const items = c.program.items.filter((i) => i.time || i.title)
      if (!items.length) return null
      return (
        <section key="program" className="iv-sec">
          <Rings />
          <Heading num={num()} eyebrow={L('program.eyebrow', c.program.eyebrow)} title={L('program.title', c.program.title) || t('invite.program.title')} />
          {look?.programStyle === 'vine' ? (
            <VineTimeline
              scroller={scroller}
              vineImg={art?.pieces?.programVine}
              items={items.map((it) => {
                const idx = c.program.items.indexOf(it)
                return {
                  time: it.time,
                  title: L(`program.items.${idx}.title`, it.title) || t(`invite.moments.${it.kind}`),
                  description: it.description ? L(`program.items.${idx}.description`, it.description) : '',
                }
              })}
            />
          ) : (
            <ol className={`iv-timeline iv-timeline--${c.program.style}`} data-iv-reveal>
              {items.map((it, i) => (
                <li key={i} className="iv-timeline__item" data-iv-reveal style={{ '--d': `${i * 90}ms` } as CSSProperties}>
                  {c.program.style === 'cards' && <MomentIcon kind={it.kind} className="iv-timeline__icon" />}
                  <span className="iv-timeline__time">{it.time}</span>
                  {c.program.style !== 'cards' && c.program.style !== 'list' && <span className="iv-timeline__dot" aria-hidden="true" />}
                  <span className="iv-timeline__body">
                    <strong>{L(`program.items.${c.program.items.indexOf(it)}.title`, it.title) || t(`invite.moments.${it.kind}`)}</strong>
                    {it.description && <span>{L(`program.items.${c.program.items.indexOf(it)}.description`, it.description)}</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      )
    },
    dress: () =>
      c.dress.title || c.dress.note || c.dress.colors.length || c.dress.photo ? (
        <section key="dress" className="iv-sec iv-sec--tinted">
          {coupleArt && <img src={coupleArt} alt="" aria-hidden="true" className="iv-couple" data-iv-reveal />}
          <Heading num={num()} title={t('invite.dress.title')} />
          {c.dress.title && (
            <p className="iv-dress__title" data-iv-reveal>
              {L('dress.title', c.dress.title)}
            </p>
          )}
          {c.dress.note && (
            <p className="iv-note" data-iv-reveal>
              {L('dress.note', c.dress.note)}
            </p>
          )}
          {!!c.dress.colors.length && (
            <div className="iv-dress__palette" data-iv-reveal>
              <p className="iv-eyebrow iv-dress__palette-label">{t('invite.dress.colors')}</p>
              <ul className="iv-swatches" aria-label={t('invite.dress.colors')}>
                {c.dress.colors.map((col, i) => (
                  <li key={i} style={{ background: col, '--d': `${i * 70}ms` } as CSSProperties} data-iv-reveal title={col} />
                ))}
              </ul>
            </div>
          )}
          {c.dress.photo && <CouplePhoto src={c.dress.photo} frame={c.dress.frame} defaultLace={laceDefault} laceImg={art?.pieces?.photoLaceFrame} className="iv-dress__photo" />}
        </section>
      ) : null,
    gifts: () =>
      c.gifts.title || c.gifts.text || c.gifts.pixKey || c.gifts.links.length ? (
        <section key="gifts" className="iv-sec">
          <Heading num={num()} title={L('gifts.title', c.gifts.title) || t('invite.gifts.title')} />
          <div className="iv-gifts__box">
            {c.gifts.text && (
              <p className="iv-note" data-iv-reveal>
                {L('gifts.text', c.gifts.text)}
              </p>
            )}
            {c.gifts.pixKey && <PixKey pix={c.gifts.pixKey} holder={c.gifts.holder} t={t} />}
            {c.gifts.links.length > 0 && (
              <div className="iv-links" data-iv-reveal>
                {c.gifts.links.map((l, i) => (
                  <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="iv-btn">
                    {l.label || t('invite.gifts.list')}
                  </a>
                ))}
              </div>
            )}
            {art?.pieces?.giftsFlorals && <img src={art.pieces.giftsFlorals} alt="" aria-hidden="true" className="iv-gifts-florals" data-iv-reveal />}
          </div>
        </section>
      ) : null,
    rsvp: () => rsvpKind && (
      <section key="rsvp" className={`iv-sec iv-rsvp ${look?.rsvpStyle === 'clean' ? 'iv-rsvp--clean' : ''}`} data-nav="confirmar">
        {look?.rsvpStyle !== 'clean' && <Corners />}
        {look?.rsvpStyle !== 'clean' &&
          (art?.pieces?.bouquet ? <img src={art.pieces.bouquet} alt="" aria-hidden="true" className="iv-bouquet" data-iv-reveal /> : <span className="iv-rsvp__env" aria-hidden="true" data-iv-reveal />)}
        <Heading num={num()} title={L('rsvp.title', c.rsvp.title) || t('invite.rsvp.title')} />
        {rsvpKind === 'form' ? (
          <RsvpForm invite={invite} guest={guest} lang={lang} mode={mode} onSubmit={onSubmitRsvp} L={L} />
        ) : (
          <>
            {c.rsvp.deadline && <p className="iv-note">{t('invite.rsvp.deadline', { date: formatDate(c.rsvp.deadline, lang) })}</p>}
            <div className="iv-links" data-iv-reveal>
              <a href={c.rsvp.link} target="_blank" rel="noopener noreferrer" className="iv-btn">
                {t('invite.rsvp.external')}
              </a>
            </div>
          </>
        )}
      </section>
    ),
    faq: () =>
      c.faq.some((f) => f.q) ? (
        <section key="faq" className="iv-sec">
          <Heading num={num()} title={t('invite.faq.title')} />
          <div className="iv-faq">
            {c.faq.map((f, i) =>
              f.q ? (
                <details key={i} data-iv-reveal>
                  <summary>{L(`faq.${i}.q`, f.q)}</summary>
                  <p>{L(`faq.${i}.a`, f.a)}</p>
                </details>
              ) : null,
            )}
          </div>
        </section>
      ) : null,
    photos: () =>
      mode === 'preview' || (c.photos.enabled && (mode === 'editor' || !invite.paid || invite.photosPaid)) ? (
        <section key="photos" className="iv-sec iv-sec--tinted" data-nav="fotos">
          <Heading num={num()} title={t('invite.photos.title')} />
          <GuestPhotos
            date={c.date}
            before={L('photos.before', c.photos.before) || t('invite.photos.before')}
            after={L('photos.after', c.photos.after) || t('invite.photos.after')}
            mode={mode}
            t={t}
            paid={invite.paid}
            onUpload={onUploadPhoto}
            load={loadPhotos}
            guestName={guest?.people[0]?.name ?? ''}
          />
        </section>
      ) : null,
  }

  const rendered = visible
    .map((id) => [id, sections[id]()] as const)
    .filter((x): x is readonly [SectionId, ReactElement] => isValidElement(x[1]))
  const menuLabel: Record<SectionId, () => string> = {
    countdown: () => t('invite.countdown.eyebrow'),
    story: () => t('invite.menu.story'),
    venues: () => L('venuesTitle', c.venuesTitle) || t('invite.venues.title'),
    stays: () => t('invite.stays.title'),
    program: () => L('program.title', c.program.title) || t('invite.program.title'),
    dress: () => t('invite.dress.title'),
    gifts: () => L('gifts.title', c.gifts.title) || t('invite.gifts.title'),
    rsvp: () => L('rsvp.title', c.rsvp.title) || t('invite.rsvp.title'),
    faq: () => t('invite.faq.title'),
    photos: () => t('invite.photos.title'),
  }
  const menuItems = [{ id: 'inicio', label: t('invite.nav.home') }, ...rendered.map(([id]) => ({ id, label: menuLabel[id]() }))]

  // foto da capa num quadro sobre o papel (padrão nos modelos com arte) ou em tela cheia
  const coverFramed = !!c.cover.photo && (c.cover.frame || (art ? 'framed' : 'full')) === 'framed'
  const hasDayNight = !!art?.dayNight && (!c.cover.photo || coverFramed)
  const coverSceneStyle = hasDayNight
    ? ({
        '--iv-cover-ink': scene === 'day' ? art.dayNight!.dayInk || theme.ink : art.dayNight!.nightInk || '#F4F1EA',
      } as CSSProperties)
    : undefined

  const cover = (
    <header className={`iv-cover ${hasDayNight ? `iv-cover--${scene}` : ''}`} data-nav="inicio" data-sec="inicio" data-scene={hasDayNight ? scene : undefined} style={coverSceneStyle}>
      {(!c.cover.photo || coverFramed) && art ? (
        <ArtCover art={art} scene={hasDayNight ? scene : undefined} className="iv-cover__art" />
      ) : c.cover.photo && !coverFramed ? (
        isVideo(c.cover.photo) ? (
          <ShortVideo className="iv-cover__media" src={c.cover.photo} />
        ) : (
          <img className="iv-cover__media" src={c.cover.photo} alt="" />
        )
      ) : (
        <div className="iv-cover__paper" aria-hidden="true">
          <span className="iv-cover__frame" />
          {c.decor.cover === 'hide' ? null : c.decor.cover ? <DecorImg src={c.decor.cover} className="iv-cover__ornament" /> : template && <Ornament type={template.ornament} className="iv-cover__ornament" />}
        </div>
      )}
      <div className={`iv-cover__content ${c.cover.photo && !coverFramed ? 'iv-cover__content--photo' : ''} ${coverFramed ? 'iv-cover__content--framed' : ''}`}>
        {coverFramed && (
          <figure className="iv-cover__portrait">{isVideo(c.cover.photo) ? <ShortVideo className="iv-cover__portrait-media" src={c.cover.photo} /> : <img className="iv-cover__portrait-media" src={c.cover.photo} alt="" />}</figure>
        )}
        {c.cover.parents && <p className="iv-cover__parents">{L('cover.parents', c.cover.parents)}</p>}
        <p className="iv-cover__phrase">{L('cover.phrase', c.cover.phrase) || t(`invite.cover.phrase.${invite.category}`)}</p>
        <h1 className="iv-cover__names">
          {c.cover.show === 'initials' ? (
            names.map((x) => x[0]).join(' & ')
          ) : (
            names.map((x, i) => (
              <span key={i}>
                {i > 0 && <span className="iv-cover__amp">&amp;</span>}
                <span className="iv-cover__name">{x}</span>
              </span>
            ))
          )}
        </h1>
        {c.cover.celebrating && <p className="iv-cover__celebrating">{L('cover.celebrating', c.cover.celebrating)}</p>}
        {c.date && (
          <p className="iv-cover__date">
            <span>{formatDate(c.date, lang, { day: '2-digit', month: '2-digit' })}</span>
            <span className="iv-cover__sep" aria-hidden="true" />
            <span>{c.date.slice(0, 4)}</span>
          </p>
        )}
        {c.city && <p className="iv-cover__city">{c.city}</p>}
        {c.cover.quote && <blockquote className="iv-cover__quote">{L('cover.quote', c.cover.quote)}</blockquote>}
        {hasDayNight && (
          <div className="iv-daynight" role="group" aria-label="Dia e noite">
            <button
              type="button"
              className={`iv-daynight__btn ${scene === 'day' ? 'is-active' : ''}`}
              aria-pressed={scene === 'day'}
              aria-label="Modo dia"
              onClick={() => setScene('day')}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6" />
              </svg>
            </button>
            <button
              type="button"
              className={`iv-daynight__btn ${scene === 'night' ? 'is-active' : ''}`}
              aria-pressed={scene === 'night'}
              aria-label="Modo noite"
              onClick={() => setScene('night')}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.2 14.5A8.2 8.2 0 0 1 9.5 3.8a8.2 8.2 0 1 0 10.7 10.7Z" />
              </svg>
            </button>
          </div>
        )}
      </div>
      <button type="button" className="iv-cover__cue" onClick={() => goTo(visible.includes('venues') ? 'local' : 'confirmar')}>
        {t('invite.scroll')}
        <span aria-hidden="true">↓</span>
      </button>
    </header>
  )

  return (
    <Pieces.Provider value={art?.pieces}>
    <Decor.Provider value={c.decor}>
      <div className={`iv iv--${mode} iv--fonts-${c.fonts} iv--${template?.ornament ?? 'line'} ${art ? 'iv--art' : ''} ${art?.pieces?.torn && look?.sectionBands !== 'clean' ? 'iv--torn' : ''} ${look?.countdown === 'solid-monogram' ? 'iv--count-solid' : ''} ${look?.sectionBands === 'clean' ? 'iv--bands-clean' : ''} ${look?.cards === 'elevated' ? 'iv--cards-elevated' : ''} ${look?.titleStyle === 'embroidered' ? 'iv--titles-embroidered' : ''} ${tyClass} iv--paper-${c.finish.paper} iv--bands-${c.finish.bands} iv--glow-${c.envelope.light} iv--tone-${c.photoTone}`} style={style} lang={lang} onClickCapture={c.music.custom ? startMusicOnTap : undefined}>
      {c.music.custom && (
        <audio ref={audio} src={c.music.custom} loop={c.music.loop} preload={mode === 'preview' ? 'none' : 'auto'} onPlay={() => {
            setPlaying(true)
            setEverPlayed(true)
          }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} data-testid="iv-audio" />
      )}
      {art && kind === 'video' && videoOpening && (
        <VideoOpening
          key={replay}
          art={art}
          label={openingLabel(c.envelope, names)}
          ribbon={c.envelope.ribbonColor}
          tapLabel={t('invite.envelope.tap')}
          skipLabel={t('invite.envelope.skip')}
          onReveal={() => setOpened(true)}
          onDone={() => setVideoOpening(false)}
        />
      )}
      {kind === 'glicinias' && videoOpening && (
        <InteractiveFloralCurtain
          key={`g${replay}`}
          lockPage={false}
          params={{ flowerColor: c.envelope.flowerColor || '#ffffff' }}
          monogram={openingLabel(c.envelope, names) ? <FloralMonogram text={openingLabel(c.envelope, names)} /> : <></>}
          buttonLabel={t('invite.envelope.tap')}
          onOpenStart={() => setOpened(true)}
          onOpened={() => setVideoOpening(false)}
        />
      )}
      {kind === 'envelope' && !opened && (
        <Envelope
          key={replay}
          envelope={c.envelope}
          names={names}
          tapLabel={t('invite.envelope.tap')}
          skipLabel={t('invite.envelope.skip')}
          onOpened={() => setOpened(true)}
        />
      )}
      <div ref={scroller} className={`iv__scroll ${opened ? 'is-open' : ''}`} role="region" aria-label={names.join(' & ') || t('invite.menu.title')} tabIndex={opened ? 0 : -1}>
        {/* só com o convite aberto: a abertura fica limpa, sem indicador de rolagem */}
        {opened && !videoOpening && <PhoneScrollbar />}
        <div className="iv__top">
          {c.logo.mode === 'custom' ? (
            <span className="iv__mono iv__mono--logo" aria-hidden="true">
              <img src={c.logo.image} alt="" />
            </span>
          ) : c.logo.mode === 'initials' ? (
            <span className="iv__mono" aria-hidden="true">
              {names.map((x) => x[0]).join('&')}
            </span>
          ) : (
            <span />
          )}
          <div className="iv__top-end">
            {INVITE_TRANSLATION && invite.languages.length > 1 && <LanguageSwitcher className="iv__lang" only={invite.languages} value={lang} onChange={onLangChange} />}
            {canReplay && (
              <button type="button" className="iv__menubtn" aria-label={t('invite.menu.replay')} title={t('invite.menu.replay')} onClick={() => setLocalReplay((r) => r + 1)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4.5 10a5.5 5.5 0 1 0 1.7-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  <path d="M5.6 2.8v3.4h3.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <button type="button" className="iv__menubtn" aria-label={t('invite.menu.open')} aria-expanded={menuOpen} aria-controls="iv-menu" onClick={() => setMenuOpen(true)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3.5 6h13M3.5 10h13M3.5 14h8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        {cover}
        {c.sections.order.map((id) => {
          const hit = rendered.find((r) => r[0] === id)
          if (hit) return cloneElement(hit[1], { 'data-sec': id } as Record<string, string>)
          // editor: a parte em edição ainda vazia ou escondida aparece como aviso, para a prévia ter para onde rolar
          if (mode !== 'editor' || focus?.sec !== id) return null
          return (
            <section key={id} className="iv-sec iv-ghost" data-sec={id}>
              <p className="iv-eyebrow">{menuLabel[id]()}</p>
              <p className="iv-note">{t(c.sections.hidden.includes(id) ? 'invite.ghost.hidden' : 'invite.ghost.empty')}</p>
            </section>
          )
        })}
        <footer className={`iv-foot ${c.footer.media ? 'iv-foot--media' : ''} ${look?.footerStyle === 'scenic' ? 'iv-foot--scenic' : ''} ${look?.footerStyle === 'scenic' && hasDayNight && scene === 'night' && art?.pieces?.footerArtNight ? 'iv-foot--night' : ''}`} data-sec="footer">
          {c.footer.media && <FootMedia src={c.footer.media} />}
          {look?.footerStyle === 'scenic' && art?.pieces?.footerArt && (
            <img
              src={hasDayNight && scene === 'night' && art.pieces.footerArtNight ? art.pieces.footerArtNight : art.pieces.footerArt}
              alt=""
              aria-hidden="true"
              className="iv-foot__scenic"
            />
          )}
          {look?.footerStyle === 'scenic' && art?.pieces?.footerRings ? (
            <img src={art.pieces.footerRings} alt="" aria-hidden="true" className="iv-foot__rings-art" />
          ) : look?.footerStyle === 'scenic' ? (
            <svg className="iv-foot__rings" viewBox="0 0 96 48" width="54" height="27" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="38" cy="24" r="16" />
              <circle cx="58" cy="24" r="16" />
            </svg>
          ) : c.decor.footer === 'hide' ? null : c.decor.footer ? (
            <DecorImg src={c.decor.footer} className="iv-foot__ornament" />
          ) : (
            template && <Ornament type={template.ornament} className="iv-foot__ornament" />
          )}
          {c.logo.mode === 'custom' && <img src={c.logo.image} alt="" className="iv-foot__logo" />}
          <p className="iv-foot__message" data-iv-reveal>
            {L('footer.message', c.footer.message) || t('invite.footer.message')}
          </p>
          <p className="iv-foot__names">{names.join(' & ')}</p>
          {look?.footerStyle === 'scenic' && c.date && <p className="iv-foot__date">{formatDate(c.date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
          {c.footer.contact && <p className="iv-foot__contact">{c.footer.contact}</p>}
          <a
            className="iv-foot__brand"
            href={siteConfig.url || '#inicio'}
            target={siteConfig.url ? '_blank' : undefined}
            rel={siteConfig.url ? 'noopener noreferrer' : undefined}
          >
            Convite by Celebrio
          </a>
        </footer>
        <div className="iv__navspace" />
      </div>
      {opened && (
        <nav className="iv-nav" aria-label={t('invite.nav.label')}>
          {NAV.filter((x) => x.id === 'inicio' || rendered.some(([s]) => sectionAnchor[s] === x.id)).map((x) => (
            <button key={x.id} type="button" className={active === x.id ? 'is-active' : ''} onClick={() => goTo(x.id)}>
              {t(x.key)}
            </button>
          ))}
        </nav>
      )}
      {opened && (
        <div id="iv-menu" className={`iv-menu ${menuOpen ? 'is-open' : ''}`} inert={!menuOpen} aria-hidden={!menuOpen}>
          <button type="button" className="iv-menu__scrim" tabIndex={-1} aria-label={t('invite.menu.close')} onClick={() => setMenuOpen(false)} />
          <nav className="iv-menu__panel" aria-label={t('invite.nav.label')}>
            <div className="iv-menu__head">
              <p className="iv-menu__names">{names.join(' & ')}</p>
              <button type="button" className="iv-menu__close" aria-label={t('invite.menu.close')} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="iv-menu__title">{t('invite.menu.title')}</p>
            <ol className="iv-menu__list">
              {menuItems.map((m, i) => (
                <li key={m.id}>
                  <button type="button" className={activeSec === m.id ? 'is-active' : ''} aria-current={activeSec === m.id ? 'location' : undefined} onClick={() => goSec(m.id)}>
                    <span className="iv-menu__num">{String(i + 1).padStart(2, '0')}</span>
                    <span>{m.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            {canReplay && (
              <button
                type="button"
                className="iv-menu__replay"
                onClick={() => {
                  setMenuOpen(false)
                  setLocalReplay((r) => r + 1)
                }}
              >
                ↻ {t('invite.menu.replay')}
              </button>
            )}
            <Divider />
            {c.date && <p className="iv-menu__date">{formatDate(c.date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
          </nav>
        </div>
      )}
      {c.music.custom && (
        <button
          type="button"
          className={`iv-music iv-music--${c.music.icon || 'clef'} ${!muted && (playing || !everPlayed) ? 'is-playing' : ''} ${opened ? '' : 'is-before'}`}
          style={
            {
              ...(c.music.bgColor ? { '--iv-music-bg': c.music.bgColor } : {}),
              ...(c.music.iconColor ? { '--iv-music-fg': c.music.iconColor } : {}),
            } as CSSProperties
          }
          aria-label={muted ? t('invite.musicPlay') : t('invite.musicPause')}
          aria-pressed={!muted}
          onClick={toggleMusic}
        >
          <MusicGlyph icon={c.music.icon || 'clef'} />
        </button>
      )}
      {banner}
      </div>
    </Decor.Provider>
    </Pieces.Provider>
  )
}

function MusicGlyph({ icon }: { icon: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="iv-music__clef">
      {icon === 'note' ? (
        <>
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </>
      ) : icon === 'vinyl' ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="5" strokeDasharray="3 3" />
          <circle cx="12" cy="12" r="2" />
        </>
      ) : icon === 'waves' ? (
        <>
          <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
        </>
      ) : icon === 'heart' ? (
        <>
          <path d="M12 20s-7-4.5-8.5-9A4.8 4.8 0 0 1 12 6.8 4.8 4.8 0 0 1 20.5 11C19 15.5 12 20 12 20Z" />
          <path d="M11 14.2V9.8l3.5-.8v3.6" />
          <circle cx="10.2" cy="14.2" r="1.1" className="iv-music__dot" />
        </>
      ) : (
        <>
          <path d="M12.6 21.2 11.4 3.6c-.1-1.6 1.6-1.8 2.2-.6.9 1.7-.1 3.9-2.2 5.7-2.6 2.2-4.1 4-3.8 6.4.3 2.4 2.9 3.6 5.2 2.9 2.2-.7 3.2-3.1 2.1-4.7-1-1.5-3.4-1.6-4.4-.2-.8 1.1-.3 2.6 1 2.9" />
          <path d="M12.6 21.2c.1 1.3-.9 2.1-2 1.9-.8-.1-1.3-.8-1-1.5" />
          <circle cx="10.4" cy="21.3" r=".9" className="iv-music__dot" />
        </>
      )}
      <path className="iv-music__cut-bg" d="M4.5 4.5l15 15" />
      <path className="iv-music__cut" d="M4.5 4.5l15 15" />
    </svg>
  )
}

function Heading({ num, title, eyebrow }: { num: string; title: string; eyebrow?: string }) {
  return (
    <div className="iv-heading" data-iv-reveal>
      {num && <span className="iv-heading__num">{num}</span>}
      {eyebrow && <p className="iv-eyebrow iv-heading__eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      <Divider />
    </div>
  )
}

function Venue({ label, v, mapLabel }: { label: string; v: { name: string; time: string; address: string; maps: string }; mapLabel: string }) {
  const href = v.maps || (v.address || v.name ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([v.name, v.address].filter(Boolean).join(', '))}` : '')
  return (
    <article className="iv-venue" data-iv-reveal>
      <p className="iv-eyebrow">{label}</p>
      <h3>{v.name}</h3>
      <p className="iv-venue__meta">
        {v.time && <strong>{v.time}</strong>}
        {v.time && v.address && ' · '}
        {v.address}
      </p>
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="iv-link">
          {mapLabel} →
        </a>
      )}
    </article>
  )
}

function CountdownSection({ date, time, title, phrase, monogram, solid, t, lang, ...rest }: { date: string; time: string; title: string; phrase: string; monogram?: string; solid?: boolean; t: (k: string) => string; lang: Lang; 'data-sec'?: string }) {
  const target = useMemo(() => eventInstant(date, time), [date, time])
  return (
    // data-sec chega aqui pelo cloneElement: precisa ir para o <section> (menu lateral e prévia do editor)
    <section className={`iv-sec iv-count ${solid ? 'iv-count--solid' : 'iv-sec--tinted'}`} {...rest}>
      {!solid && <Corners />}
      {monogram && (
        <p className="iv-count__mono" aria-hidden="true" data-iv-reveal>
          {monogram}
        </p>
      )}
      <p className="iv-eyebrow" data-iv-reveal>
        {t('invite.countdown.eyebrow')}
      </p>
      <h2 className="iv-count__title" data-iv-reveal>
        {title}
      </h2>
      <div className="iv-count__grid" data-iv-reveal>
        <Countdown
          target={target}
          labels={[t('invite.countdown.days'), t('invite.countdown.hours'), t('invite.countdown.minutes'), t('invite.countdown.seconds')]}
        />
      </div>
      {phrase && <p className="iv-note">{phrase}</p>}
      {!solid && <Divider />}
      <p className="iv-count__date" data-iv-reveal>
        {formatDate(date, lang, { dateStyle: 'full' })}
      </p>
    </section>
  )
}

function PixKey({ pix, holder, t }: { pix: string; holder: string; t: (k: string) => string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="iv-pix" data-iv-reveal>
      <p className="iv-eyebrow">{t('invite.gifts.pix')}</p>
      <code>{pix}</code>
      {holder && <p className="iv-pix__holder">{holder}</p>}
      <button
        type="button"
        className="iv-btn iv-btn--ghost"
        onClick={() => {
          navigator.clipboard?.writeText(pix).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
          })
        }}
      >
        {copied ? t('invite.gifts.copied') : t('invite.gifts.copy')}
      </button>
    </div>
  )
}

/** notas: uma linha vira parágrafo; várias viram lista */
function Notes({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
  if (lines.length < 2)
    return (
      <p className="iv-note" data-iv-reveal>
        {text}
      </p>
    )
  return (
    <ul className="iv-notes" data-iv-reveal>
      {lines.map((l, i) => (
        <li key={i}>{l}</li>
      ))}
    </ul>
  )
}

/** vídeo curto, mudo, em loop nos primeiros 10 segundos */
/** Linha do tempo botânica: um ramo ilustrado (imagem gerada) cresce de cima para baixo conforme o convidado rola */
function VineTimeline({
  scroller,
  vineImg,
  items,
}: {
  scroller: React.RefObject<HTMLDivElement | null>
  vineImg?: string
  items: { time: string; title: string; description: string }[]
}) {
  const listRef = useRef<HTMLOListElement>(null)
  const [progress, setProgress] = useState(() => (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.25))

  useEffect(() => {
    const el = listRef.current
    const root = scroller.current
    if (!el || !root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const update = () => {
      const sr = root.getBoundingClientRect()
      const er = el.getBoundingClientRect()
      const start = sr.top + sr.height * 0.92
      const end = sr.top + sr.height * 0.38
      const span = Math.max(100, er.height + (start - end) * 0.65)
      const p = Math.min(1, Math.max(0.08, (start - er.top) / span))
      setProgress(p)
    }
    update()
    root.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    ro.observe(root)
    return () => {
      root.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [scroller])

  return (
    <ol ref={listRef} className={`iv-vine ${vineImg ? 'iv-vine--art' : ''}`}>
      {vineImg ? (
        <span className="iv-vine__art-wrap" aria-hidden="true">
          <img
            src={vineImg}
            alt=""
            className="iv-vine__art iv-vine__art--grow"
            style={
              {
                '--vine-p': `${Math.round(progress * 100)}%`,
                '--vine-fade': `${Math.min(100, Math.round(progress * 100) + 22)}%`,
              } as CSSProperties
            }
          />
        </span>
      ) : (
        <svg className="iv-vine__stem" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="iv-vine__track" d="M20 2 C 26 22, 14 42, 20 62 C 25 78, 16 90, 20 98" />
          <path className="iv-vine__grow" d="M20 2 C 26 22, 14 42, 20 62 C 25 78, 16 90, 20 98" style={{ clipPath: `inset(0 0 ${(1 - progress) * 100}% 0)` }} />
        </svg>
      )}
      {items.map((it, i) => {
        const threshold = items.length <= 1 ? 0.2 : 0.2 + (i / (items.length - 1)) * 0.65
        const grown = progress >= threshold
        return (
          <li key={i} className={`iv-vine__item ${grown ? 'is-grown' : ''}`}>
            <span className="iv-vine__node" aria-hidden="true">
              {!vineImg && (
                <svg viewBox="0 0 44 44" width="38" height="38">
                  <path className="iv-vine__leaf iv-vine__leaf--l" d="M22 24 C 12 22, 6 15, 4 9 C 12 10, 19 15, 22 24 Z" />
                  <path className="iv-vine__leaf iv-vine__leaf--r" d="M22 20 C 32 18, 38 11, 40 5 C 32 6, 25 11, 22 20 Z" />
                  <circle className="iv-vine__bud" cx="22" cy="22" r="4.2" />
                </svg>
              )}
            </span>
            <div className="iv-vine__body">
              {it.time && <span className="iv-vine__time">{it.time}</span>}
              <strong className="iv-vine__title">{it.title}</strong>
              {it.description && <span className="iv-vine__desc">{it.description}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Foto do casal (história, traje) com a moldura escolhida */
function CouplePhoto({ src, frame, defaultLace, laceImg, className }: { src: string; frame: PhotoFrame; defaultLace?: boolean; laceImg?: string; className: string }) {
  if (frame === 'torn')
    return (
      <figure className="iv-pic iv-pic--torn" data-iv-reveal>
        <span className="iv-pic__paper" aria-hidden="true" />
        <img src={src} alt="" className="iv-pic__img" />
      </figure>
    )
  if (frame === 'polaroid')
    return (
      <figure className="iv-pic iv-pic--polaroid" data-iv-reveal>
        <img src={src} alt="" className="iv-pic__img" />
      </figure>
    )
  if (defaultLace)
    return (
      <figure className={`iv-pic iv-pic--lace ${laceImg ? 'iv-pic--lace-art' : ''}`} data-iv-reveal>
        <img src={src} alt="" className="iv-pic__img" />
        {laceImg ? <img src={laceImg} alt="" aria-hidden="true" className="iv-pic__lace-img" /> : <span className="iv-pic__lace" aria-hidden="true" />}
      </figure>
    )
  return <img src={src} alt="" className={className} data-iv-reveal />
}

function ShortVideo({ src, className }: { src: string; className: string }) {
  return (
    <video
      className={className}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      onTimeUpdate={(e) => {
        const v = e.currentTarget
        if (v.currentTime > 10) v.currentTime = 0
      }}
    />
  )
}

function FootMedia({ src }: { src: string }) {
  return isVideo(src) ? <ShortVideo className="iv-foot__media" src={src} /> : <img className="iv-foot__media" src={src} alt="" aria-hidden="true" />
}

const isVideo = (src: string) => /\.(mp4|webm)(\?|$)|^data:video\//i.test(src)
