import { siteConfig } from '../config/site'
import { LilyMark } from './LilyMark'
import './Logo.css'

type Props = { className?: string; layout?: 'inline' | 'stacked' }

/** Logo Celebrio: buquê de lírios + nome em caligrafia */
export function Logo({ className = '', layout = 'inline' }: Props) {
  return (
    <span className={`logo logo--${layout} ${className}`}>
      <LilyMark className="logo__mark" single={layout === 'inline'} strokeWidth={layout === 'inline' ? 1.1 : 1.3} />
      <span className="logo__word" aria-hidden="true">
        {siteConfig.brand.wordmark}
      </span>
      <span className="visually-hidden">{siteConfig.brand.name}</span>
    </span>
  )
}
