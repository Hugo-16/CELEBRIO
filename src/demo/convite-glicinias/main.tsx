import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import { Capa } from './Capa'
import './convite.css'

/**
 * Convite das glicínias, feito por etapas em página ISOLADA (convite-glicinias.html).
 * Não passa pelo App do site: os convites no ar não mudam.
 * Por enquanto só a capa. A abertura (components/floral-curtain) entra na etapa 3.
 */
function Convite() {
  const [vez, setVez] = useState(0)
  return (
    <main className="cg">
      <Capa key={vez} />
      {/* provisório: sai quando a cortina de glicínias entrar */}
      <button type="button" className="cg-rever" onClick={() => setVez(vez + 1)}>
        Rever a abertura
      </button>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Convite />
  </StrictMode>,
)
