import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useT } from '../../i18n'
import { LanguageSwitcher } from '../../components/LanguageSwitcher'
import { navigate, paths, type PanelSection } from '../../lib/router'
import { backend, isDemo, type Guest, type Invite } from '../backend'
import { useSession } from '../session'
import { Dashboard } from './Dashboard'
import { Editor } from './Editor'
import { Partner } from './Partner'
import { Guests } from './Guests'
import { Rsvps } from './Rsvps'
import { Tables } from './Tables'
import { Photos } from './Photos'
import { Payment } from './Payment'

export type PanelCtx = {
  invite: Invite
  /** salva campos do convite no servidor e atualiza a tela */
  update: (patch: Partial<Invite>) => Promise<Invite>
  setInvite: (i: Invite) => void
  guests: Guest[]
  reloadGuests: () => Promise<void>
  setGuests: (g: Guest[]) => void
}

const NAV: { id: PanelSection; icon: string }[] = [
  { id: 'inicio', icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z' },
  { id: 'convite', icon: 'M4 6h16M4 12h10M4 18h7M17 14l3 3-5 5h-3v-3z' },
  { id: 'parceiro', icon: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 8v6M14 11h6' },
  { id: 'convidados', icon: 'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a2.5 2.5 0 1 0 0-5M2 20c0-3 3-5 6-5s6 2 6 5M16 14c3 0 6 2 6 5' },
  { id: 'confirmacoes', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6' },
  { id: 'mesas', icon: 'M4 9h16M6 9v10M18 9v10M8 5h8l2 4H6z' },
  { id: 'fotos', icon: 'M4 6h16v13H4zM8 6l2-2h4l2 2M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  { id: 'pagamento', icon: 'M3 6h18v12H3zM3 10h18M7 15h4' },
]

export function PanelPage({ inviteId, section }: { inviteId?: string; section: PanelSection }) {
  const t = useT()
  const { ready, user } = useSession()
  const [invite, setInvite] = useState<Invite | null | undefined>(undefined)
  const [list, setList] = useState<Invite[] | null>(null)
  const [guests, setGuests] = useState<Guest[]>([])
  // erro ao buscar a lista: mostra o aviso em vez de ficar em "Carregando…" para sempre
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (ready && !user) navigate(paths.signin(window.location.hash))
  }, [ready, user])

  // sem convite na rota: abre o único ou mostra a lista
  useEffect(() => {
    if (!user || inviteId) return
    setLoadError(false)
    backend.invites
      .listMine()
      .then((all) => {
        if (all.length === 1) navigate(paths.panel(all[0].id, section))
        else setList(all)
      })
      .catch(() => setLoadError(true))
  }, [user, inviteId, section])

  useEffect(() => {
    if (!user || !inviteId) return
    setInvite(undefined)
    backend.invites.get(inviteId).then(setInvite).catch(() => setInvite(null))
    backend.guests.list(inviteId).then(setGuests).catch(() => setGuests([]))
  }, [user, inviteId])

  useEffect(() => {
    document.title = `${t(`panel.nav.${section}`)} · Celebrio`
  }, [section, t])

  const update = useCallback(
    async (patch: Partial<Invite>) => {
      const next = await backend.invites.update(inviteId!, patch)
      setInvite(next)
      return next
    },
    [inviteId],
  )
  const reloadGuests = useCallback(async () => {
    if (inviteId) setGuests(await backend.guests.list(inviteId))
  }, [inviteId])

  if (!ready || !user) return <div className="pnl-msg">{t('common.loading')}</div>

  if (!inviteId) {
    if (loadError) return <div className="pnl-msg">{t('common.error')}</div>
    if (!list) return <div className="pnl-msg">{t('common.loading')}</div>
    return (
      <section className="pnl-list container ph-no-capture">
        <h1>{t('panel.myInvites')}</h1>
        {!list.length && <p>{t('panel.none')}</p>}
        <ul>
          {list.map((i) => (
            <li key={i.id}>
              <a href={paths.panel(i.id)}>
                <strong>{i.content.names.filter(Boolean).join(' & ') || t('panel.untitled')}</strong>
                <span>{t(`events.${i.category}`)} · {i.paid ? t('panel.status.published') : t('panel.status.draft')}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href={paths.create()} className="btn btn--primary">
          {t('panel.newInvite')}
        </a>
      </section>
    )
  }

  if (invite === undefined) return <div className="pnl-msg">{t('common.loading')}</div>
  if (invite === null) return <div className="pnl-msg">{t('panel.notFound')}</div>

  const ctx: PanelCtx = { invite, update, setInvite, guests, reloadGuests, setGuests }
  const title = invite.content.names.filter(Boolean).join(' & ')

  let body: ReactNode
  switch (section) {
    case 'convite':
      body = <Editor ctx={ctx} />
      break
    case 'parceiro':
      body = <Partner ctx={ctx} />
      break
    case 'convidados':
      body = <Guests ctx={ctx} />
      break
    case 'confirmacoes':
      body = <Rsvps ctx={ctx} />
      break
    case 'mesas':
      body = <Tables ctx={ctx} />
      break
    case 'fotos':
      body = <Photos ctx={ctx} />
      break
    case 'pagamento':
      body = <Payment ctx={ctx} />
      break
    default:
      body = <Dashboard ctx={ctx} />
  }

  return (
    <div className="pnl ph-no-capture">
      <aside className="pnl__side">
        <a href="#inicio" className="pnl__brand">
          CELEBRIO
        </a>
        <nav aria-label={t('panel.navLabel')}>
          {NAV.map((n) => (
            <a key={n.id} href={paths.panel(invite.id, n.id)} className={section === n.id ? 'is-active' : ''} aria-current={section === n.id ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={n.icon} />
              </svg>
              <span>{t(`panel.nav.${n.id}`)}</span>
            </a>
          ))}
        </nav>
      </aside>
      <div className="pnl__main">
        <header className="pnl__top">
          <a href={paths.panel()} className="pnl__title" title={t('panel.myInvites')}>
            {title || t('panel.untitled')}
          </a>
          <span className={`pnl__badge ${invite.paid ? 'is-live' : ''}`}>{invite.paid ? t('panel.status.published') : t('panel.status.draft')}</span>
          <span className="pnl__spacer" />
          <LanguageSwitcher />
          <UserMenu name={user.name} avatar={user.avatar} />
        </header>
        {!invite.paid && section !== 'pagamento' && (
          <div className="pnl__alert" role="status">
            <div>
              <strong>{t('panel.pending.title')}</strong>
              <p>{t('panel.pending.text')}</p>
            </div>
            <a href={paths.panel(invite.id, 'pagamento')} className="btn btn--small">
              {t('panel.pending.cta')}
            </a>
          </div>
        )}
        {isDemo && <p className="pnl__demo">{t('common.demoMode')}</p>}
        <div className="pnl__content">{body}</div>
      </div>
    </div>
  )
}

function UserMenu({ name, avatar }: { name: string; avatar: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <div className="pnl__user">
      <button type="button" className="pnl__avatar" aria-expanded={open} aria-label={t('panel.userMenu')} onClick={() => setOpen(!open)}>
        {avatar ? <img src={avatar} alt="" /> : <span>{name.slice(0, 1).toUpperCase()}</span>}
      </button>
      {open && (
        <div className="pnl__menu" role="menu">
          <p>{name}</p>
          <a role="menuitem" href={paths.profile()}>
            {t('profile.title')}
          </a>
          <a role="menuitem" href={paths.panel()}>
            {t('panel.myInvites')}
          </a>
          <a role="menuitem" href={paths.create()}>
            {t('panel.newInvite')}
          </a>
          <a role="menuitem" href={paths.account()}>
            {t('legal.myData')}
          </a>
          <button
            role="menuitem"
            type="button"
            onClick={async () => {
              await backend.auth.signOut()
              navigate('#inicio')
            }}
          >
            {t('panel.signOut')}
          </button>
        </div>
      )}
    </div>
  )
}
