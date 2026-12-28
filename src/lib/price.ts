import { siteConfig } from '../config/site'
import { formatMoney, getLang, type Lang } from '../i18n'

/** Valor único dos convites (config/site.ts → pricing), sempre em reais. Ex.: "R$ 57,90" */
export const formatInvitePrice = (lang: Lang = getLang()) =>
  formatMoney(siteConfig.pricing.invitePrice, siteConfig.pricing.currency, lang)

/** Adicional da confirmação de presença (config/site.ts → pricing.rsvpPrice). Ex.: "R$ 17,90" */
export const formatRsvpPrice = (lang: Lang = getLang()) =>
  formatMoney(siteConfig.pricing.rsvpPrice, siteConfig.pricing.currency, lang)

/** Adicional das fotos dos convidados (config/site.ts → pricing.photosPrice). Ex.: "R$ 25,30" */
export const formatPhotosPrice = (lang: Lang = getLang()) =>
  formatMoney(siteConfig.pricing.photosPrice, siteConfig.pricing.currency, lang)

/** Convite sob medida, criado do zero (config/site.ts → pricing.customPrice). Ex.: "R$ 298,70" */
export const formatCustomPrice = (lang: Lang = getLang()) =>
  formatMoney(siteConfig.pricing.customPrice, siteConfig.pricing.currency, lang)
