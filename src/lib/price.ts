import { siteConfig } from '../config/site'
import { formatMoney, getLang, type Lang } from '../i18n'

/** Valor único dos convites (config/site.ts → pricing), sempre em reais. Ex.: "R$ 57,90" */
export const formatInvitePrice = (lang: Lang = getLang()) =>
  formatMoney(siteConfig.pricing.invitePrice, siteConfig.pricing.currency, lang)
