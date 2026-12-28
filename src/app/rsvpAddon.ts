import { siteConfig } from '../config/site'
import { safeLink } from '../lib/safeUrl'
import type { Invite, InviteContent } from './backend/types'

type RsvpState = Pick<Invite, 'paid' | 'rsvpPaid' | 'photosPaid' | 'content'>

/**
 * Confirmação de presença já é nativa (incluída no valor do convite).
 * O álbum de fotos dos convidados é o adicional opcional pago (photosPrice).
 */

/** a pessoa quer usar a confirmação da Celebrio */
export const usesRsvp = (i: Pick<Invite, 'content'>) => i.content.rsvp.mode === 'celebrio'

/** confirmação é nativa, nunca gera cobrança extra */
export const owesRsvp = (_i: RsvpState) => false

/** escolheu fotos dos convidados com o convite já publicado, mas ainda não pagou o adicional */
export const owesPhotos = (i: RsvpState) => Boolean(i.content.photos.enabled) && i.paid && !i.photosPaid

/** quanto falta pagar por este convite, com ou sem o adicional de fotos dos convidados */
export function amountDue(i: Pick<Invite, 'paid' | 'photosPaid'>, withPhotos = false) {
  const { invitePrice, photosPrice } = siteConfig.pricing
  const cents = (i.paid ? 0 : Math.round(invitePrice * 100)) + (withPhotos && !i.photosPaid ? Math.round(photosPrice * 100) : 0)
  return cents / 100
}

/** desmarcar o adicional volta ao link de fora, se houver um; senão, sem confirmação */
export function withRsvpMode(c: InviteContent, on: boolean): InviteContent {
  return { ...c, rsvp: { ...c.rsvp, mode: on ? 'celebrio' : safeLink(c.rsvp.link) ? 'link' : 'none' } }
}

export function withPhotosEnabled(c: InviteContent, on: boolean): InviteContent {
  return { ...c, photos: { ...c.photos, enabled: on } }
}
