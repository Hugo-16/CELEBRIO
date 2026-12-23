import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import { Convite } from './Convite'
import './convite.css'

/**
 * Convite das glicínias, feito por etapas em página ISOLADA (convite-glicinias.html).
 * Não passa pelo App do site: os convites no ar não mudam.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Convite />
  </StrictMode>,
)
