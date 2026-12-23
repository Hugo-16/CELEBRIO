import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Política de segurança (CSP) do site publicado. O GitHub Pages não deixa
 * mandar cabeçalhos HTTP, então ela vai numa <meta> no index.html, só no
 * build (o servidor de desenvolvimento do Vite precisa de scripts inline).
 */
function securityMeta(supabaseUrl: string, analytics: boolean): Plugin {
  let api = 'https://*.supabase.co wss://*.supabase.co'
  try {
    if (supabaseUrl) {
      const u = new URL(supabaseUrl)
      api = `${u.origin} wss://${u.host}`
    }
  } catch {
    /* URL inválida: fica o padrão */
  }
  // PostHog (análise, só com consentimento): o próprio PostHog pede *.posthog.com,
  // porque os subdomínios mudam; o gravador de sessão usa um worker em blob:
  const ph = analytics ? ' https://*.posthog.com' : ''
  const csp = [
    "default-src 'self'",
    `script-src 'self'${ph}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${api}${ph}`,
    ...(analytics ? ["worker-src 'self' blob: data:"] : []),
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ')
  return {
    name: 'celebrio-security-meta',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
    ],
  }
}

// base relativa: o build funciona em qualquer subpasta ou hospedagem estática
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: './',
    build: {
      rollupOptions: {
        // cortina.html: página isolada de demonstração da cortina de pérolas
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          cortina: fileURLToPath(new URL('./cortina.html', import.meta.url)),
          // glicinias.html: página isolada de demonstração da cortina de glicínias
          glicinias: fileURLToPath(new URL('./glicinias.html', import.meta.url)),
          // ceu-dos-sonhos.html: convite de chá de bebê "O Céu dos Sonhos" (ursinho na nuvem)
          'ceu-dos-sonhos': fileURLToPath(new URL('./ceu-dos-sonhos.html', import.meta.url)),
          // convite-glicinias.html: convite das glicínias, em construção por etapas
          'convite-glicinias': fileURLToPath(new URL('./convite-glicinias.html', import.meta.url)),
        },
      },
    },
    plugins: [react(), securityMeta(env.VITE_SUPABASE_URL ?? '', Boolean(env.VITE_POSTHOG_KEY))],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})
