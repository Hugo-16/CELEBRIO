import { useRef } from 'react'
import { siteConfig } from './config/site'
import { useReveal } from './hooks/useReveal'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Gallery } from './components/Gallery'
import { HowItWorks } from './components/HowItWorks'
import { Benefits } from './components/Benefits'
import { Featured } from './components/Featured'
import { About } from './components/About'
import { Faq } from './components/Faq'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { RibbonTrail } from './components/RibbonTrail'

export default function App() {
  const main = useRef<HTMLElement>(null)
  useReveal(main)

  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" ref={main} tabIndex={-1}>
        <Hero />
        <Gallery />
        <HowItWorks />
        <Benefits />
        <Featured />
        <About />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <RibbonTrail enabled={siteConfig.effects.ribbonTrail} />
    </>
  )
}
