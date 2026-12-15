import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n'
import { navigate, paths } from '../lib/router'
import { backend } from '../app/backend'
import './AccountMenu.css'

/**
 * Menu pequeno que desce da foto do perfil: atalhos para as áreas da conta e
 * "Meu perfil" com todas as informações. Fecha ao escolher, ao tocar fora ou com Esc.
 */
export function AccountMenu({ name, email, children, className = '' }: { name: string; email: string; children: ReactNode; className?: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const items: { href: string; label: string }[] = [
    { href: paths.profile(), label: t('profile.title') },
    { href: paths.panel(), label: t('panel.myInvites') },
    { href: paths.create(), label: t('panel.newInvite') },
    { href: paths.account(), label: t('legal.myData') },
  ]

  return (
    <div className={`acct ${className}`} ref={root}>
      <button type="button" className="acct__btn" aria-expanded={open} aria-controls={id} aria-label={t('panel.userMenu')} onClick={() => setOpen(!open)}>
        {children}
        <svg className="acct__chev" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div id={id} className="acct__menu">
          <div className="acct__who">
            <strong>{name || email}</strong>
            {name && email && <span>{email}</span>}
          </div>
          <nav aria-label={t('panel.userMenu')}>
            {items.map((x) => (
              <a key={x.href} href={x.href} onClick={() => setOpen(false)}>
                {x.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            className="acct__out"
            onClick={async () => {
              setOpen(false)
              await backend.auth.signOut()
              navigate('#inicio')
            }}
          >
            {t('panel.signOut')}
          </button>
        </div>
      )}
    </div>
  )
}
