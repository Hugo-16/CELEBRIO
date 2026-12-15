import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { siteConfig } from '../config/site'
import { paths } from '../lib/router'
import { useLang, useT } from '../i18n'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Close, Menu } from './Icons'
import { AccountMenu } from './AccountMenu'
import { useSession } from '../app/session'
import { useMyInvites } from '../app/myInvites'
import './Header.css'

const MAX_FIT = 4

/** Entrar no painel: depois do login, volta para #/painel */
const SIGN_IN_HREF = paths.signin('#/painel')

/** Primeiro nome de quem está logado (do perfil do Google ou do e-mail) */
function firstName(name: string, email: string) {
  const n = (name || email.split('@')[0] || '').trim().split(/[\s._-]+/)[0] ?? ''
  const cap = n.charAt(0).toUpperCase() + n.slice(1)
  return cap.length > 14 ? cap.slice(0, 13) + '…' : cap
}

/** "Entrar" para visitantes; avatar e primeiro nome (leva ao painel) para quem está logado */
function AccountLink({ onClick, menu = false }: { onClick?: () => void; menu?: boolean }) {
  const t = useT()
  const { user } = useSession()
  if (!user) {
    return (
      <a href={SIGN_IN_HREF} className="header__signin" onClick={onClick}>
        {t('site.header.signIn')}
      </a>
    )
  }
  const name = firstName(user.name, user.email)
  // na barra do computador: a foto abre um menu pequeno (perfil, convites, sair)
  if (menu)
    return (
      <AccountMenu name={user.name} email={user.email} className="header__acct">
        {user.avatar ? (
          <img className="header__avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
        ) : (
          <span className="header__avatar" aria-hidden="true">
            {name.charAt(0)}
          </span>
        )}
        <span className="header__user-short">{name}</span>
      </AccountMenu>
    )
  return (
    <a href={paths.profile()} className="header__signin header__user" onClick={onClick} title={`${t('site.header.profile')} · ${user.email}`}>
      {user.avatar ? (
        <img className="header__avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
      ) : (
        <span className="header__avatar" aria-hidden="true">
          {name.charAt(0)}
        </span>
      )}
      <span className="header__user-name">
        <span className="header__user-hello">{t('site.header.hello', { name })}</span>
        <span className="header__user-short">{name}</span>
      </span>
    </a>
  )
}

export function Header({ isHome = true }: { isHome?: boolean }) {
  const t = useT()
  const { lang } = useLang()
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
  const barRef = useRef<HTMLDivElement>(null)

  /*
   * Encaixe no desktop: os rótulos mudam de tamanho de idioma para idioma.
   * 0 = tudo à mostra; 1 = sem o link "Início" (a logo já leva ao início);
   * 2 = só o avatar de quem está logado (sem o nome); 3 = sem o botão
   * principal; 4 = menu recolhido, como no celular.
   * `needs` guarda a largura que faltou em cada nível, para voltar ao nível
   * anterior quando a tela crescer.
   */
  const [fit, setFit] = useState(0)
  const fitRef = useRef(0)
  const needs = useRef<number[]>([])
  const needsKey = useRef('')
  // idioma novo ou fontes carregadas: mede de novo a partir do layout completo
  const [fonts, setFonts] = useState(0)
  const { user } = useSession()
  // "Escolher meu convite" só para quem ainda não tem convite
  const { showChooseCta } = useMyInvites()
  // entrar ou sair muda a largura do canto direito (avatar e nome)
  const measureKey = `${lang}/${fonts}/${user ? user.name || user.email : ''}/${showChooseCta}`
  const [measured, setMeasured] = useState(measureKey)
  if (measured !== measureKey) {
    setMeasured(measureKey)
    setFit(0)
  }
  useEffect(() => {
    const set = document.fonts
    if (!set) return
    const bump = () => setFonts((n) => n + 1)
    set.ready.then(bump)
    set.addEventListener('loadingdone', bump)
    return () => set.removeEventListener('loadingdone', bump)
  }, [])
  useLayoutEffect(() => {
    fitRef.current = fit
    if (needsKey.current !== measured) {
      needsKey.current = measured
      needs.current = []
    }
    const bar = barRef.current
    if (!bar) return
    const check = () => {
      if (!window.matchMedia('(min-width: 960px)').matches) return
      // quanto o conteúdo passa da borda interna da barra
      const box = bar.getBoundingClientRect()
      const end = box.right - parseFloat(getComputedStyle(bar).paddingRight)
      const right = Math.max(...[...bar.children].map((el) => el.getBoundingClientRect().right))
      const missing = right - end
      if (fit < MAX_FIT && missing > 0.5) {
        needs.current[fit] = bar.clientWidth + missing
        setFit(fit + 1)
      } else if (fit > 0 && bar.clientWidth >= (needs.current[fit - 1] ?? Infinity)) {
        setFit(fit - 1)
      }
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(bar)
    return () => ro.disconnect()
  }, [fit, measured])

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
    const focusSelector = 'a, select'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu()
        toggleRef.current?.focus()
      }
      // mantém o foco dentro do menu aberto
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>(focusSelector)].filter(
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
      if (window.matchMedia('(min-width: 960px)').matches && fitRef.current < MAX_FIT) setOpen(false)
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
    <header
      className={`header is-fit-${fit} ${scrolled || open ? 'is-solid' : ''} ${open && !closing ? 'is-open' : ''}`}
    >
      <div className="container header__bar" ref={barRef}>
        <a href="#inicio" className="header__brand" aria-label={t('site.brand.backHome', { brand: siteConfig.brand.name })} onClick={close}>
          <Logo />
        </a>

        <nav className="header__nav" aria-label={t('site.header.mainNav')}>
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href} className={item.id === 'home' ? 'header__nav-home' : undefined}>
                <a href={item.href} aria-current={current === item.href ? 'location' : undefined}>
                  {t(`site.nav.${item.id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <LanguageSwitcher className="header__lang" />
          <AccountLink menu />
          {showChooseCta && (
            <a href={paths.home('modelos')} className="btn btn--primary header__cta">
              {t('site.header.cta')}
            </a>
          )}
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="header__toggle"
          aria-expanded={open && !closing}
          aria-controls="menu-mobile"
          aria-label={open && !closing ? t('site.header.closeMenu') : t('site.header.openMenu')}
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
        <nav aria-label={t('site.header.menuNav')} className="header__panel-inner">
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={close} aria-current={current === item.href ? 'location' : undefined}>
                  {t(`site.nav.${item.id}`)}
                </a>
              </li>
            ))}
          </ul>
          <div className="header__panel-extra">
            <LanguageSwitcher className="header__lang" compact={false} align="start" up />
            <AccountLink onClick={close} />
          </div>
          {showChooseCta && (
            <a href={paths.home('modelos')} className="btn btn--primary" onClick={close}>
              {t('site.header.cta')}
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}
