import { siteConfig } from '../config/site'
import { safeLink } from '../lib/safeUrl'
import type { Invite, InviteContent } from './backend/types'

type RsvpState = Pick<Invite, 'paid' | 'rsvpPaid' | 'content'>

/**
 * Confirmação de presença = serviço à parte (adicional pago). O convite pode
 * ficar sem confirmação, levar a um link de fora (grátis) ou usar a da
 * Celebrio, que só funciona para os convidados depois de paga (rsvpPaid, que
 * só o servidor marca).
 */

/** a pessoa quer usar a confirmação da Celebrio (e já pagou, se o convite está publicado) */
export const usesRsvp = (i: RsvpState) => i.content.rsvp.mode === 'celebrio' && (i.rsvpPaid || !i.paid)

/** escolheu a confirmação da Celebrio com o convite já publicado, mas ainda não pagou o adicional */
export const owesRsvp = (i: RsvpState) => i.content.rsvp.mode === 'celebrio' && i.paid && !i.rsvpPaid

/** quanto falta pagar por este convite, com ou sem o adicional */
export function amountDue(i: Pick<Invite, 'paid' | 'rsvpPaid'>, withRsvp: boolean) {
  const { invitePrice, rsvpPrice } = siteConfig.pricing
  const cents = (i.paid ? 0 : Math.round(invitePrice * 100)) + (withRsvp && !i.rsvpPaid ? Math.round(rsvpPrice * 100) : 0)
  return cents / 100
}

/** desmarcar o adicional volta ao link de fora, se houver um; senão, sem confirmação */
export function withRsvpMode(c: InviteContent, on: boolean): InviteContent {
  return { ...c, rsvp: { ...c.rsvp, mode: on ? 'celebrio' : safeLink(c.rsvp.link) ? 'link' : 'none' } }
}
