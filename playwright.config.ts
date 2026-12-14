import { defineConfig, devices } from '@playwright/test'

/**
 * Testes de ponta a ponta no MODO DEMONSTRAÇÃO (sem Supabase): tudo fica no
 * localStorage e o pagamento é simulado. Rodam no build de produção servido
 * pelo `vite preview`, num celular (Pixel 7) em português.
 *
 *   npm run test:e2e
 */
const PORT = 4173

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'celular', use: { ...devices['Pixel 7'] } }],
  webServer: {
    // sem VITE_SUPABASE_* o app entra no modo demonstração
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' },
  },
})
