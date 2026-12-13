import { useLang, useT } from '../i18n'
import { formatInvitePrice } from '../lib/price'
import './Price.css'

/** Selo discreto de preço exibido nos detalhes e na visualização do convite */
export function Price({ className = '' }: { className?: string }) {
  const t = useT()
  const { lang } = useLang()
  return (
    <p className={`price ${className}`}>
      <span className="price__label">{t('site.price.label')}</span>
      <span className="price__value">{formatInvitePrice(lang)}</span>
    </p>
  )
}
