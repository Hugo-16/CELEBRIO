import { siteConfig } from '../config/site'
import { safeLink } from '../lib/safeUrl'
import type { Invite, InviteContent } from './backend/types'

type RsvpState = Pick<Invite, 'paid' | 'rsvpPaid' | 'content'>

/**
 * Confirmação de presença já é nativa (incluída no valor do convite).
 * O casal pode usar a confirmação da Celebrio, um link externo ou deixar sem.
 */

/** a pessoa quer usar a confirmação da Celebrio */
export const usesRsvp = (i: RsvpState) => i.content.rsvp.mode === 'celebrio'

/** confirmação é nativa, nunca gera cobrança extra */
export const owesRsvp = (_i: RsvpState) => false

/** quanto falta pagar por este convite */
export function amountDue(i: Pick<Invite, 'paid' | 'rsvpPaid'>, _withRsvp = false) {
  const { invitePrice } = siteConfig.pricing
  const cents = i.paid ? 0 : Math.round(invitePrice * 100)
  return cents / 100
}

/** desmarcar o adicional volta ao link de fora, se houver um; senão, sem confirmação */
export function withRsvpMode(c: InviteContent, on: boolean): InviteContent {
  return { ...c, rsvp: { ...c.rsvp, mode: on ? 'celebrio' : safeLink(c.rsvp.link) ? 'link' : 'none' } }
}
