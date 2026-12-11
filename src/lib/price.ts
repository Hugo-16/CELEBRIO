import { siteConfig } from '../config/site'

/** Valor único dos convites (config/site.ts → pricing). Ex.: "R$ 30,00" */
export const formatInvitePrice = () =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: siteConfig.pricing.currency }).format(
    siteConfig.pricing.invitePrice,
  )
