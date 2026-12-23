import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import { Capa } from './Capa'
import './convite.css'

/**
 * Convite das glicínias, feito por etapas em página ISOLADA (convite-glicinias.html).
 * Não passa pelo App do site: os convites no ar não mudam.
 * Esta é a tela INTERNA, que aparece depois da abertura. A abertura (components/floral-curtain) entra na etapa 3.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="cg">
      <Capa />
    </main>
  </StrictMode>,
)
