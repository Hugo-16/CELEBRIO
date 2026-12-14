import { useState } from 'react'
import { formatDate, useT, type Lang } from '../../i18n'
import { paths } from '../../lib/router'
import { rich } from '../../components/legal/rich'
import type { Guest, PersonAnswer, PublicInvite, RsvpResponse } from '../backend/types'
import type { InviteViewMode } from './InviteView'

export const AGE_BANDS = ['0-2', '3-5', '6-11', '12-17']

type Props = {
  invite: PublicInvite['invite']
  guest: Guest | null
  lang: Lang
  mode: InviteViewMode
  onSubmit?: (r: RsvpResponse, label?: string) => Promise<void>
  L: (path: string, original: string) => string
}

const blank = (name = '', kid = false): PersonAnswer => ({ name, attending: null, kid, ageBand: '', diets: [], notes: '' })

export function RsvpForm({ invite, guest, lang, mode, onSubmit, L }: Props) {
  const t = useT(lang)
  const c = invite.content
  const sample = mode !== 'live'
  const open = !guest && invite.openLink

  const initial = (): PersonAnswer[] => {
    if (guest?.response) return guest.response.people
    if (guest) {
      const list = guest.people.map((p) => blank(p.name, p.kid))
      if (guest.plusOne) list.push({ ...blank(''), name: '' })
      return list
    }
    if (sample) return [blank(t('invite.rsvp.sampleA')), blank(t('invite.rsvp.sampleB'))]
    return [blank()]
  }

  const [people, setPeople] = useState<PersonAnswer[]>(initial)
  const [message, setMessage] = useState(guest?.response?.message ?? '')
  const [transport, setTransport] = useState(guest?.response?.transport ?? false)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>(guest?.response ? 'sent' : 'idle')
  const [editing, setEditing] = useState(!guest?.response)
  const [healthConsent, setHealthConsent] = useState(Boolean(guest?.response?.healthConsentAt))

  if (!sample && !guest && !invite.openLink) {
    return <p className="iv-note">{t('invite.rsvp.needLink')}</p>
  }

  const label = guest?.label || (sample ? t('invite.rsvp.sampleFamily') : '')
  const kidsOk = c.kidsAllowed && (sample || open || guest?.kids)
  const update = (i: number, patch: Partial<PersonAnswer>) => setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)))
  // restrições alimentares e observações podem revelar dados de saúde: pedem autorização destacada
  const hasHealthInfo = people.some((p) => p.attending && (p.diets.length > 0 || p.notes.trim()))
  const needsConsent = hasHealthInfo && !healthConsent
  // linhas com nome já escrito pelos anfitriões; as demais (acompanhante,
  // crianças, link aberto) são opcionais e podem ficar em branco
  const fixed = sample ? 2 : open ? 0 : (guest?.people.length ?? 0)
  const isBlank = (p: PersonAnswer) => !p.name.trim() && p.attending === null
  const valid =
    people.some((p) => p.name.trim() && p.attending !== null) &&
    people.every((p, i) => (i >= fixed && isBlank(p)) || (p.name.trim() && p.attending !== null)) &&
    !needsConsent

  const submit = async () => {
    if (!onSubmit || sample || !valid) return
    setState('sending')
    try {
      await onSubmit(
        {
          at: new Date().toISOString(),
          lang,
          people: people.filter((p) => p.name.trim()),
          message,
          transport,
          ...(hasHealthInfo ? { healthConsentAt: guest?.response?.healthConsentAt ?? new Date().toISOString() } : {}),
        },
        open ? people.map((p) => p.name).join(', ') : undefined,
      )
      setState('sent')
      setEditing(false)
    } catch {
      setState('error')
    }
  }

  if (!editing && state === 'sent') {
    const yes = people.filter((p) => p.attending)
    return (
      <div className="iv-rsvp__done" data-iv-reveal>
        <p className="iv-rsvp__thanks">{L('rsvp.thanks', c.rsvp.thanks) || t('invite.rsvp.thanks')}</p>
        <p className="iv-note">
          {yes.length ? t('invite.rsvp.summaryYes', { names: yes.map((p) => p.name).join(', ') }) : t('invite.rsvp.summaryNo')}
        </p>
        {!open && (
          <button type="button" className="iv-btn iv-btn--ghost" onClick={() => setEditing(true)}>
            {t('invite.rsvp.change')}
          </button>
        )}
      </div>
    )
  }

  return (
    <form
      className="iv-form"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <p className="iv-eyebrow">{t('invite.rsvp.tellUs')}</p>
      {label && <p className="iv-form__family">{label}</p>}
      {c.rsvp.deadline && <p className="iv-note">{t('invite.rsvp.deadline', { date: formatDate(c.rsvp.deadline, lang) })}</p>}
      {sample && <p className="iv-form__sample">{t('invite.rsvp.sampleNote')}</p>}

      {people.map((p, i) => (
        <fieldset key={i} className="iv-person">
          <legend className="visually-hidden">{p.name || t('invite.rsvp.person', { n: i + 1 })}</legend>
          {i >= fixed ? (
            <input
              className="iv-input"
              placeholder={guest?.plusOne && !open && i === fixed && !p.kid ? t('invite.rsvp.plusOne') : t('invite.rsvp.name')}
              aria-label={guest?.plusOne && !open && i === fixed && !p.kid ? t('invite.rsvp.plusOne') : t('invite.rsvp.name')}
              value={p.name}
              onChange={(e) => update(i, { name: e.target.value })}
              autoComplete="name"
            />
          ) : (
            <p className="iv-person__name">{p.name}</p>
          )}
          <div className="iv-choice" role="radiogroup" aria-label={p.name || t('invite.rsvp.name')}>
            <button type="button" role="radio" aria-checked={p.attending === true} onClick={() => update(i, { attending: true })}>
              {t('invite.rsvp.yes')}
            </button>
            <button type="button" role="radio" aria-checked={p.attending === false} onClick={() => update(i, { attending: false })}>
              {t('invite.rsvp.no')}
            </button>
          </div>
          {p.attending && (
            <div className="iv-person__more">
              {p.kid && (
                <label className="iv-field">
                  <span>{t('invite.rsvp.age')}</span>
                  <select className="iv-input" value={p.ageBand} onChange={(e) => update(i, { ageBand: e.target.value })}>
                    <option value="">—</option>
                    {AGE_BANDS.map((b) => (
                      <option key={b} value={b}>
                        {t('invite.rsvp.years', { band: b })}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {!!c.rsvp.diets.length && (
                <div className="iv-diets">
                  <span>{t('invite.rsvp.diets')}</span>
                  {c.rsvp.diets.map((d) => (
                    <label key={d} className="iv-check">
                      <input
                        type="checkbox"
                        checked={p.diets.includes(d)}
                        onChange={(e) => update(i, { diets: e.target.checked ? [...p.diets, d] : p.diets.filter((x) => x !== d) })}
                      />
                      {t(`diets.${d}`)}
                    </label>
                  ))}
                </div>
              )}
              {c.rsvp.askDietNotes && (
                <input
                  className="iv-input"
                  placeholder={t('invite.rsvp.dietNotes')}
                  value={p.notes}
                  onChange={(e) => update(i, { notes: e.target.value })}
                />
              )}
            </div>
          )}
        </fieldset>
      ))}

      {(open || kidsOk) && (
        <div className="iv-form__add">
          {open && (
            <button type="button" className="iv-link" onClick={() => setPeople((ps) => [...ps, blank()])}>
              + {t('invite.rsvp.addPerson')}
            </button>
          )}
          {kidsOk && (
            <button type="button" className="iv-link" onClick={() => setPeople((ps) => [...ps, blank('', true)])}>
              + {t('invite.rsvp.addKid')}
            </button>
          )}
        </div>
      )}

      {c.rsvp.askTransport && (
        <label className="iv-check">
          <input type="checkbox" checked={transport} onChange={(e) => setTransport(e.target.checked)} />
          {t('invite.rsvp.transport')}
        </label>
      )}

      {c.rsvp.askMessage && (
        <label className="iv-field">
          <span>{L('rsvp.messageLabel', c.rsvp.messageLabel) || t('invite.rsvp.message')}</span>
          <textarea className="iv-input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
      )}

      {hasHealthInfo && (
        <label className="iv-check iv-form__consent">
          <input type="checkbox" checked={healthConsent} onChange={(e) => setHealthConsent(e.target.checked)} />
          {t('legal.rsvp.health')}
        </label>
      )}
      {needsConsent && <p className="iv-note">{t('legal.rsvp.healthNeeded')}</p>}

      <p className="iv-form__privacy">
        {rich(t('legal.rsvp.privacy'), {
          privacy: (
            <a href={paths.privacy()} target="_blank" rel="noopener">
              {t('legal.privacy')}
            </a>
          ),
        })}
      </p>
      <button type="submit" className="iv-btn" disabled={sample || !valid || state === 'sending'}>
        {state === 'sending' ? t('invite.rsvp.sending') : t('invite.rsvp.send')}
      </button>
      {sample && <p className="iv-form__sample">{t('invite.rsvp.previewDisabled')}</p>}
      {state === 'error' && <p className="iv-form__error">{t('invite.rsvp.error')}</p>}
    </form>
  )
}
