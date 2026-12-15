import { useEffect, useState, type CSSProperties } from 'react'
import { siteConfig } from '../../config/site'
import { findTemplate, themes, templateTitle } from '../../content/templates'
import { InviteCard } from '../../components/InviteCard'
import { formatDate, useLang, useT, type Lang } from '../../i18n'
import { navigate, paths } from '../../lib/router'
import { backend, isDemo, type Guest, type Invite } from '../backend'
import { loadDraft } from '../draft'
import { useMyInvites } from '../myInvites'
import '../app.css'

type Counts = { guests: number; people: number; yes: number; no: number; waiting: number }

function countGuests(list: Guest[]): Counts {
  let people = 0
  let yes = 0
  let no = 0
  let waiting = 0
  for (const g of list) {
    people += g.people.length
    if (!g.response) {
      waiting += g.people.length
      continue
    }
    for (const p of g.response.people) {
      if (p.attending === true) yes++
      else if (p.attending === false) no++
      else waiting++
    }
  }
  return { guests: list.length, people, yes, no, waiting }
}

/** dias até a data do evento (negativo: já passou; null: sem data) */
function daysUntil(iso: string) {
  if (!iso) return null
  const day = new Date(`${iso.slice(0, 10)}T12:00:00`)
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  return Math.round((day.getTime() - today.getTime()) / 86_400_000)
}

/**
 * Perfil (#/perfil): aberto pela foto no topo do site. Reúne os eventos e
 * convites da pessoa, os números de cada um e os atalhos da conta.
 */
export function ProfilePage() {
  const t = useT()
  const { lang } = useLang()
  const { ready, user, invites, error } = useMyInvites()
  const [counts, setCounts] = useState<Record<string, Counts>>({})
  const draft = loadDraft()
  const draftNames = draft?.content.names.filter(Boolean).join(' & ')
  const hasDraft = Boolean(draft && (draftNames || draft.step > 0))

  useEffect(() => {
    document.title = `${t('profile.title')} · ${siteConfig.brand.name}`
  }, [t])

  useEffect(() => {
    if (!invites) return
    let live = true
    Promise.all(invites.map(async (i) => [i.id, countGuests(await backend.guests.list(i.id).catch(() => []))] as const)).then((all) => {
      if (live) setCounts(Object.fromEntries(all))
    })
    return () => {
      live = false
    }
  }, [invites])

  if (!ready) return <p className="prof__msg">{t('common.loading')}</p>
  if (!user) {
    return (
      <section className="prof container">
        <div className="prof__card prof__signin">
          <h1 className="prof__h1">{t('profile.title')}</h1>
          <p>{t('profile.signin')}</p>
          <a className="btn btn--primary" href={paths.signin(paths.profile())}>
            {t('site.header.signIn')}
          </a>
        </div>
      </section>
    )
  }

  const total = Object.values(counts).reduce(
    (a, c) => ({ guests: a.guests + c.people, yes: a.yes + c.yes }),
    { guests: 0, yes: 0 },
  )
  const published = invites?.filter((i) => i.paid).length ?? 0
  const name = user.name || user.email.split('@')[0]
  // o próximo evento primeiro; os que já passaram vão para o fim
  const sorted = [...(invites ?? [])].sort((a, b) => {
    const da = daysUntil(a.content.date)
    const db = daysUntil(b.content.date)
    const rank = (d: number | null) => (d === null ? 1e6 : d < 0 ? 2e6 - d : d)
    return rank(da) - rank(db)
  })

  return (
    <section className="prof container">
      <header className="prof__head prof__card">
        {user.avatar ? (
          <img className="prof__avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
        ) : (
          <span className="prof__avatar" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="prof__who">
          <h1 className="prof__h1">{t('site.header.hello', { name: name.split(/\s+/)[0] })}</h1>
          <p className="prof__email">{user.email}</p>
        </div>
        <div className="prof__head-actions">
          <a href={paths.create()} className="btn btn--primary btn--small">
            {t('panel.newInvite')}
          </a>
          <button
            type="button"
            className="btn btn--small"
            onClick={async () => {
              await backend.auth.signOut()
              navigate('#inicio')
            }}
          >
            {t('panel.signOut')}
          </button>
        </div>
      </header>

      {invites && invites.length > 0 && (
        <dl className="prof__stats">
          <div>
            <dt>{t('profile.stats.invites')}</dt>
            <dd>{invites.length}</dd>
          </div>
          <div>
            <dt>{t('profile.stats.published')}</dt>
            <dd>{published}</dd>
          </div>
          <div>
            <dt>{t('profile.stats.guests')}</dt>
            <dd>{total.guests}</dd>
          </div>
          <div>
            <dt>{t('profile.stats.confirmed')}</dt>
            <dd>{total.yes}</dd>
          </div>
        </dl>
      )}

      {hasDraft && (
        <div className="prof__card prof__draft">
          <div>
            <strong>{t('profile.draft.title')}</strong>
            <p>{draftNames ? t('profile.draft.textNames', { names: draftNames }) : t('profile.draft.text')}</p>
          </div>
          <a href={paths.create()} className="btn btn--small">
            {t('profile.draft.cta')}
          </a>
        </div>
      )}

      <h2 className="prof__h2">{t('profile.events')}</h2>
      {error ? (
        <p className="prof__msg">{t('common.error')}</p>
      ) : !invites ? (
        <p className="prof__msg">{t('common.loading')}</p>
      ) : !invites.length ? (
        <div className="prof__card prof__empty">
          <p>{t('profile.none')}</p>
          <a href={paths.events()} className="btn btn--primary">
            {t('site.header.cta')}
          </a>
        </div>
      ) : (
        <ul className="prof__list">
          {sorted.map((inv) => (
            <EventCard key={inv.id} invite={inv} counts={counts[inv.id]} lang={lang} />
          ))}
        </ul>
      )}

      <h2 className="prof__h2">{t('profile.account')}</h2>
      <div className="prof__links">
        <a href={paths.account()} className="prof__link">
          <strong>{t('legal.myData')}</strong>
          <span>{t('profile.links.data')}</span>
        </a>
        <a href={paths.privacy()} className="prof__link">
          <strong>{t('legal.privacy')}</strong>
          <span>{t('profile.links.privacy')}</span>
        </a>
        <a href={paths.events()} className="prof__link">
          <strong>{t('profile.links.models')}</strong>
          <span>{t('profile.links.modelsText')}</span>
        </a>
      </div>
      {isDemo && <p className="prof__msg prof__demo">{t('common.demoMode')}</p>}
    </section>
  )
}

function EventCard({ invite, counts, lang }: { invite: Invite; counts?: Counts; lang: Lang }) {
  const t = useT()
  const tpl = findTemplate(invite.templateId)
  const names = invite.content.names.filter(Boolean).join(' & ') || t('panel.untitled')
  const days = daysUntil(invite.content.date)
  const when =
    days === null
      ? t('profile.noDate')
      : days > 1
        ? t('profile.daysLeft', { n: days })
        : days === 1
          ? t('profile.tomorrow')
          : days === 0
            ? t('profile.today')
            : t('profile.past')
  return (
    <li className="prof__event prof__card">
      {tpl && (
        <a href={paths.panel(invite.id)} className="prof__thumb" style={{ '--backdrop': themes[tpl.theme].backdrop } as CSSProperties} aria-hidden="true" tabIndex={-1}>
          <InviteCard template={tpl} decorative />
        </a>
      )}
      <div className="prof__event-body">
        <p className="prof__event-kind">
          {t(`events.${invite.category}`)}
          {tpl && ` · ${templateTitle(tpl)}`}
        </p>
        <h3 className="prof__event-names">
          <a href={paths.panel(invite.id)}>{names}</a>
        </h3>
        <p className="prof__event-date">
          {invite.content.date && <span>{formatDate(invite.content.date, lang)}</span>}
          <span className={`prof__when ${days !== null && days < 0 ? 'is-past' : ''}`}>{when}</span>
        </p>
        <p className="prof__event-meta">
          <span className={`pnl__badge ${invite.paid ? 'is-live' : ''}`}>{invite.paid ? t('panel.status.published') : t('panel.status.draft')}</span>
          {counts && (
            <span>
              {t('profile.guestCount', { n: counts.people })} · {t('profile.yesCount', { n: counts.yes })}
              {counts.waiting > 0 && ` · ${t('profile.waitingCount', { n: counts.waiting })}`}
            </span>
          )}
        </p>
        <div className="prof__event-actions">
          <a href={paths.panel(invite.id)} className="btn btn--primary btn--small">
            {t('profile.open')}
          </a>
          <a href={paths.panel(invite.id, 'convite')} className="btn btn--small">
            {t('profile.edit')}
          </a>
          <a href={paths.panel(invite.id, 'convidados')} className="btn btn--small">
            {t('panel.nav.convidados')}
          </a>
          <a href={paths.preview(invite.id)} target="_blank" rel="noopener" className="btn btn--small">
            {t('editor.preview')}
          </a>
          {!invite.paid && (
            <a href={paths.panel(invite.id, 'pagamento')} className="btn btn--small">
              {t('profile.publish')}
            </a>
          )}
        </div>
      </div>
    </li>
  )
}
