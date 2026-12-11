/**
 * O GitHub Pages deixa o navegador guardar a página por até 10 minutos.
 * Depois de um novo deploy, esta verificação busca o index.html sem cache;
 * se ele aponta para outro pacote de código, recarrega uma vez para mostrar
 * a versão nova.
 */
export function ensureLatestVersion() {
  if (import.meta.env.DEV) return
  const current = document.querySelector<HTMLScriptElement>('script[type="module"][src*="assets/index-"]')
  const currentFile = current?.src.split('/').pop()
  if (!currentFile) return

  fetch(window.location.pathname, { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : ''))
    .then((html) => {
      const latest = html.match(/assets\/(index-[\w-]+\.js)/)?.[1]
      if (!latest || latest === currentFile) return
      const key = `celebrio:reload:${latest}`
      if (sessionStorage.getItem(key)) return // evita recarregar em laço
      sessionStorage.setItem(key, '1')
      window.location.reload()
    })
    .catch(() => {})
}
