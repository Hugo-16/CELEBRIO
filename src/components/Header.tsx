import { useCallback, useEffect, useRef, useState } from 'react'
import { siteConfig } from '../config/site'
import { paths } from '../lib/router'
import { Logo } from './Logo'
import { Close, Menu } from './Icons'
import './Header.css'

export function Header({ isHome = true }: { isHome?: boolean }) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)

  // fecha o menu com a animação de saída (instantâneo se o movimento for reduzido)
  const closeMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpen(false)
      return
    }
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 280)
  }, [])

  const openMenu = () => {
    window.clearTimeout(closeTimer.current)
    setClosing(false)
    setOpen(true)
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('#inicio')
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Fundo do cabeçalho ao rolar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Destaca a seção visível na navegação
  useEffect(() => {
    if (!isHome) return
    const ids = siteConfig.nav.filter((n) => !n.href.startsWith('#/')).map((n) => n.href.slice(1))
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [isHome])

  // Menu mobile: Esc fecha, trava rolagem, foco no primeiro link
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu()
        toggleRef.current?.focus()
      }
      // mantém o foco dentro do menu aberto
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>('a')].filter(
          Boolean,
        ) as HTMLElement[]
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 960px)').matches) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open, closeMenu])

  const close = () => {
    if (open) closeMenu()
  }
  const current = isHome ? active : paths.events()

  return (
    <header className={`header ${scrolled || open ? 'is-solid' : ''} ${open && !closing ? 'is-open' : ''}`}>
      <div className="container header__bar">
        <a href="#inicio" className="header__brand" aria-label={`${siteConfig.brand.name}, voltar ao início`} onClick={close}>
          <Logo />
        </a>

        <nav className="header__nav" aria-label="Principal">
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} aria-current={current === item.href ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a href={paths.events()} className="btn btn--primary header__cta">
          Escolher meu convite
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="header__toggle"
          aria-expanded={open && !closing}
          aria-controls="menu-mobile"
          aria-label={open && !closing ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => (open && !closing ? closeMenu() : openMenu())}
        >
          <span className="header__toggle-icon" key={open && !closing ? 'x' : 'm'}>
            {open && !closing ? <Close /> : <Menu />}
          </span>
        </button>
      </div>

      <div
        id="menu-mobile"
        ref={panelRef}
        className={`header__panel ${closing ? 'is-closing' : ''}`}
        hidden={!open}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <nav aria-label="Menu" className="header__panel-inner">
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={close} aria-current={current === item.href ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={paths.events()} className="btn btn--primary" onClick={close}>
            Escolher meu convite
          </a>
        </nav>
      </div>
    </header>
  )
}
