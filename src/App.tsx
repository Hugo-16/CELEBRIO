import { useEffect, useRef } from 'react'
import { siteConfig } from './config/site'
import { useReveal } from './hooks/useReveal'
import { routeKey, useRoute } from './lib/router'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { EventsSection } from './components/EventsSection'
import { Gallery } from './components/Gallery'
import { HowItWorks } from './components/HowItWorks'
import { Benefits } from './components/Benefits'
import { Featured } from './components/Featured'
import { About } from './components/About'
import { Faq } from './components/Faq'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { RibbonTrail } from './components/RibbonTrail'
import { FlowPage } from './flow/FlowPage'
import { Wizard } from './app/wizard/Wizard'
import { SignIn } from './app/auth/SignIn'
import { PanelPage } from './app/panel/PanelLayout'
import { GuestPage } from './app/invite/GuestPage'
import { PreviewPage } from './app/invite/PreviewPage'
import { LegalPage } from './components/legal/LegalPage'
import { CookieNotice } from './components/legal/CookieNotice'
import { AccountPage } from './app/account/AccountPage'
import { ProfilePage } from './app/account/ProfilePage'
import { useLang, useT } from './i18n'

export default function App() {
  const main = useRef<HTMLElement>(null)
  const route = useRoute()
  const key = routeKey(route)
  useLang() // redesenha o site ao trocar de idioma
  const t = useT()
  useReveal(main, [key])

  // troca de página: volta ao topo; na página inicial, rola até a âncora pedida
  useEffect(() => {
    if (route.name === 'home' && route.anchor) {
      const el = document.getElementById(route.anchor)
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, route.name === 'home' ? route.anchor : ''])

  // convite do convidado e prévia: tela cheia, sem o cabeçalho do site
  if (route.name === 'guest') return <GuestPage slug={route.slug} token={route.token} />
  if (route.name === 'preview') return <PreviewPage inviteId={route.inviteId} />
  // painel: layout próprio (sem o aviso de cookies, que cobriria a barra de salvar no celular;
  // quem chega aqui já aceitou os termos no login)
  if (route.name === 'panel') return <PanelPage inviteId={route.inviteId} section={route.section} />
  // criação do convite: tela própria, sem o menu do site, com as etapas num menu lateral
  if (route.name === 'create' || route.name === 'customize') {
    return (
      <>
        <main id="conteudo" key={key} className="page-enter">
          <Wizard template={route.template} category={route.category} />
        </main>
        <CookieNotice />
      </>
    )
  }

  return (
    <>
      <a
        href="#conteudo"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
      >
        {t('common.skip')}
      </a>
      <Header isHome={route.name === 'home'} />
      <main id="conteudo" ref={main} tabIndex={-1} key={key} className="page-enter">
        {route.name === 'home' ? (
          <>
            <Hero />
            <EventsSection />
            <Gallery />
            <HowItWorks />
            <Benefits />
            <Featured />
            <About />
            <Faq />
            <FinalCta />
          </>
        ) : route.name === 'signin' ? (
          <SignIn returnTo={route.returnTo} />
        ) : route.name === 'legal' ? (
          <LegalPage doc={route.doc} section={route.section} />
        ) : route.name === 'account' ? (
          <AccountPage />
        ) : route.name === 'profile' ? (
          <ProfilePage />
        ) : route.name === 'events' || route.name === 'models' || route.name === 'detail' ? (
          <FlowPage route={route} />
        ) : null}
      </main>
      <Footer />
      <RibbonTrail enabled={siteConfig.effects.ribbonTrail} />
      <CookieNotice />
    </>
  )
}
