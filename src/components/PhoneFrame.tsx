import type { ReactNode } from 'react'
import './PhoneFrame.css'

/** Moldura de celular desenhada em CSS (sem imagens) */
export function PhoneFrame({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={`phone ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      <div className="phone__screen">
        <span className="phone__island" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
