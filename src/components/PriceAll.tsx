import { useLang, useT } from '../i18n'
import { formatInvitePrice } from '../lib/price'
import './PriceAll.css'

/**
 * Preço único bem à vista ("Todos os modelos por R$ 57,90, pagamento único"),
 * para ninguém rolar os modelos procurando um mais barato.
 */
export function PriceAll({ className = '' }: { className?: string }) {
  const t = useT()
  const { lang } = useLang()
  const price = formatInvitePrice(lang)
  const [before, after] = t('site.price.all', { price: '\u0000' }).split('\u0000')
  return (
    <p className={`price-all ${className}`}>
      {before}
      <strong>{price}</strong>
      {after}
    </p>
  )
}
