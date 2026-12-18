import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import '../../styles/tokens.css'
import { GardenDemo } from './GardenDemo'
import '../cortina/demo.css'

/**
 * Página ISOLADA de demonstração da cortina de glicínias (glicinias.html).
 * Não passa pelo App do site: nada do resto da Celebrio muda.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GardenDemo />
  </StrictMode>,
)
