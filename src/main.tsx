import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource-variable/dm-sans/index.css'
import './styles/tokens.css'
import './styles/global.css'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ensureLatestVersion } from './lib/freshness'
import { handleAuthReturn } from './app/session'
import { initAnalytics } from './lib/analytics'

ensureLatestVersion()
handleAuthReturn()
initAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
