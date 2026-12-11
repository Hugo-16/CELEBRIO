import { formatInvitePrice } from '../lib/price'
import './Price.css'

/** Selo discreto de preço exibido nos detalhes e na visualização do convite */
export function Price({ className = '' }: { className?: string }) {
  return (
    <p className={`price ${className}`}>
      <span className="price__label">Valor do convite</span>
      <span className="price__value">{formatInvitePrice()}</span>
    </p>
  )
}
