import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import '../../styles/tokens.css'
import '../../styles/global.css'
import { RascunhoPage } from './RascunhoPage'
import './rascunho.css'

/**
 * Página de trabalho (rascunho.html): só existe com `npm run dev` e não entra no site publicado.
 * Mostra um modelo novo antes de gerar as imagens. Usada pela skill convites-casamento.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RascunhoPage />
  </StrictMode>,
)
