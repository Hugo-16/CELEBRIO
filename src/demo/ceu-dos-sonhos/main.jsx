import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// fontes servidas pelo próprio site (a CSP do Celebrio bloqueia o Google Fonts)
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/allura/latin-400.css'
import '@fontsource/nunito-sans/latin-300.css'
import '@fontsource/nunito-sans/latin-400.css'
import '@fontsource/nunito-sans/latin-600.css'
import App from './App.jsx'
import './styles.css'

/**
 * Convite "O Céu dos Sonhos" (chá de bebê), página isolada ceu-dos-sonhos.html.
 * Não passa pelo App do site: nada do resto da Celebrio muda.
 * Dados do convite (nome, data, endereço...) ficam em config.js.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
