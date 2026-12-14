import { useState } from 'react'
import { formatDate, useT, type Lang } from '../../i18n'
import { paths } from '../../lib/router'
import { rich } from '../../components/legal/rich'
import type { AskLevel, ExtraAnswers, ExtraQuestion, Guest, PersonAnswer, PublicInvite, RsvpResponse } from '../backend/types'
import { ageBandsOf } from '../rsvpOptions'
import type { InviteViewMode } from './InviteView'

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
  const [answers, setAnswers] = useState<ExtraAnswers>(() => guest?.response?.answers ?? (guest?.response?.transport ? { transport: 'yes' } : {}))
  // "insistente": na primeira tentativa de enviar sem responder, pede de novo
  const [nudged, setNudged] = useState(false)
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
  const bands = ageBandsOf(c)
  const menu = c.rsvp.menu.filter((m) => m.name.trim() && m.options.some((o) => o.trim()))
  // perguntas extras só fazem sentido para quem vai
  const anyoneGoing = people.some((p) => p.attending)
  const q = c.rsvp.questions
  const custom = c.rsvp.custom.filter((x) => x.level !== 'off' && x.label.trim())
  const filled = (k: ExtraQuestion) => (k === 'travel' ? Boolean(answers.arrival && answers.departure) : Boolean(answers[k]?.trim()))
  const missing = (level: AskLevel) =>
    anyoneGoing &&
    ((Object.keys(q) as ExtraQuestion[]).some((k) => q[k] === level && !filled(k)) || custom.some((x) => x.level === level && !answers.custom?.[x.id]?.trim()))
  const putAnswer = (patch: ExtraAnswers) => setAnswers((a) => ({ ...a, ...patch }))
  const valid =
    people.some((p) => p.name.trim() && p.attending !== null) &&
    people.every((p, i) => (i >= fixed && isBlank(p)) || (p.name.trim() && p.attending !== null)) &&
    !needsConsent &&
    !missing('required')
  const insisting = nudged && missing('insist')

  /** só guarda o que foi perguntado */
  const cleanAnswers = (): ExtraAnswers => {
    if (!anyoneGoing) return {}
    const out: ExtraAnswers = {}
    if (q.transport !== 'off' && answers.transport) out.transport = answers.transport
    if (q.travel !== 'off') Object.assign(out, answers.arrival && { arrival: answers.arrival }, answers.departure && { departure: answers.departure })
    if (q.stay !== 'off' && answers.stay?.trim()) out.stay = answers.stay.trim().slice(0, 200)
    if (q.booking !== 'off' && answers.booking?.trim()) out.booking = answers.booking.trim().slice(0, 120)
    const cu = Object.fromEntries(custom.map((x) => [x.id, (answers.custom?.[x.id] ?? '').trim().slice(0, 500)]).filter(([, v]) => v))
    if (Object.keys(cu).length) out.custom = cu
    return out
  }

  const submit = async () => {
    if (!onSubmit || sample || !valid) return
    if (!nudged && missing('insist')) {
      setNudged(true)
      return
    }
    setState('sending')
    try {
      await onSubmit(
        {
          at: new Date().toISOString(),
          lang,
          people: people
            .filter((p) => p.name.trim())
            .map((p) => {
              const chosen = p.attending ? Object.fromEntries(menu.map((m) => [m.id, p.menu?.[m.id] ?? '']).filter(([, v]) => v)) : {}
              const { menu: _drop, ...rest } = p
              return Object.keys(chosen).length ? { ...rest, menu: chosen } : rest
            }),
          message,
          transport: cleanAnswers().transport === 'yes',
          answers: cleanAnswers(),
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
                    {bands.map((b) => (
                      <option key={b} value={b}>
                        {t('invite.rsvp.years', { band: b })}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {menu.map((m) => (
                <label key={m.id} className="iv-field">
                  <span>{m.name}</span>
                  <select className="iv-input" value={p.menu?.[m.id] ?? ''} onChange={(e) => update(i, { menu: { ...p.menu, [m.id]: e.target.value } })}>
                    <option value="">{t('invite.rsvp.menuPick')}</option>
                    {m.options
                      .filter((o) => o.trim())
                      .map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                  </select>
                </label>
              ))}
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

      {anyoneGoing && (
        <ExtraQuestions
          q={q}
          custom={custom}
          stays={c.stays.map((x) => x.name).filter(Boolean)}
          answers={answers}
          put={putAnswer}
          t={t}
          highlight={insisting}
        />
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
      {insisting && <p className="iv-note iv-form__nudge">{t('invite.rsvp.nudge')}</p>}
      {missing('required') && people.some((p) => p.attending) && <p className="iv-note">{t('invite.rsvp.requiredNote')}</p>}
      <button type="submit" className="iv-btn" disabled={sample || !valid || state === 'sending'}>
        {state === 'sending' ? t('invite.rsvp.sending') : insisting ? t('invite.rsvp.sendAnyway') : t('invite.rsvp.send')}
      </button>
      {sample && <p className="iv-form__sample">{t('invite.rsvp.previewDisabled')}</p>}
      {state === 'error' && <p className="iv-form__error">{t('invite.rsvp.error')}</p>}
    </form>
  )
}

type T = (k: string, v?: Record<string, string | number>) => string

/** Perguntas extras que os anfitriões ligaram no editor */
function ExtraQuestions({
  q,
  custom,
  stays,
  answers,
  put,
  t,
  highlight,
}: {
  q: Record<ExtraQuestion, AskLevel>
  custom: { id: string; label: string; level: AskLevel }[]
  stays: string[]
  answers: ExtraAnswers
  put: (a: ExtraAnswers) => void
  t: T
  highlight: boolean
}) {
  const mark = (level: AskLevel, empty: boolean) => ({
    'data-level': level,
    className: `iv-field ${highlight && level === 'insist' && empty ? 'is-asked' : ''}`,
  })
  const star = (level: AskLevel) => (level === 'required' ? <span aria-hidden="true"> *</span> : null)
  const other = t('invite.rsvp.q.stayOther')
  const stayIsOther = answers.stay !== undefined && answers.stay !== '' && !stays.includes(answers.stay)
  return (
    <div className="iv-extra">
      {q.transport !== 'off' && (
        <div {...mark(q.transport, !answers.transport)} role="radiogroup" aria-label={t('invite.rsvp.q.transport')} aria-required={q.transport === 'required'}>
          <span>
            {t('invite.rsvp.q.transport')}
            {star(q.transport)}
          </span>
          <div className="iv-choice iv-choice--small">
            <button type="button" role="radio" aria-checked={answers.transport === 'yes'} onClick={() => put({ transport: 'yes' })}>
              {t('common.yes')}
            </button>
            <button type="button" role="radio" aria-checked={answers.transport === 'no'} onClick={() => put({ transport: 'no' })}>
              {t('common.no')}
            </button>
          </div>
        </div>
      )}
      {q.travel !== 'off' && (
        <div {...mark(q.travel, !(answers.arrival && answers.departure))}>
          <span>
            {t('invite.rsvp.q.travel')}
            {star(q.travel)}
          </span>
          <div className="iv-extra__row">
            <label>
              <small>{t('invite.rsvp.q.arrival')}</small>
              <input className="iv-input" type="date" value={answers.arrival ?? ''} onChange={(e) => put({ arrival: e.target.value })} required={q.travel === 'required'} />
            </label>
            <label>
              <small>{t('invite.rsvp.q.departure')}</small>
              <input className="iv-input" type="date" value={answers.departure ?? ''} min={answers.arrival || undefined} onChange={(e) => put({ departure: e.target.value })} required={q.travel === 'required'} />
            </label>
          </div>
        </div>
      )}
      {q.stay !== 'off' && (
        <label {...mark(q.stay, !answers.stay?.trim())}>
          <span>
            {t('invite.rsvp.q.stay')}
            {star(q.stay)}
          </span>
          {stays.length ? (
            <>
              <select className="iv-input" value={stayIsOther ? other : (answers.stay ?? '')} onChange={(e) => put({ stay: e.target.value === other ? ' ' : e.target.value })}>
                <option value="">—</option>
                {stays.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
                <option value={other}>{other}</option>
              </select>
              {stayIsOther && <input className="iv-input" aria-label={other} placeholder={other} value={answers.stay?.trimStart() ?? ''} onChange={(e) => put({ stay: e.target.value || ' ' })} />}
            </>
          ) : (
            <input className="iv-input" value={answers.stay ?? ''} onChange={(e) => put({ stay: e.target.value })} />
          )}
        </label>
      )}
      {q.booking !== 'off' && (
        <label {...mark(q.booking, !answers.booking?.trim())}>
          <span>
            {t('invite.rsvp.q.booking')}
            {star(q.booking)}
          </span>
          <input className="iv-input" value={answers.booking ?? ''} onChange={(e) => put({ booking: e.target.value })} maxLength={120} />
        </label>
      )}
      {custom.map((x) => (
        <label key={x.id} {...mark(x.level, !answers.custom?.[x.id]?.trim())}>
          <span>
            {x.label}
            {star(x.level)}
          </span>
          <input className="iv-input" value={answers.custom?.[x.id] ?? ''} maxLength={500} onChange={(e) => put({ custom: { ...answers.custom, [x.id]: e.target.value } })} />
        </label>
      ))}
    </div>
  )
}
