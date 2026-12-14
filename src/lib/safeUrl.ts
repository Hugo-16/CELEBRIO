/**
 * Endereços digitados pelo casal (links, mapas, fotos, música) só são usados
 * se forem http(s). Isso impede links do tipo "javascript:" ou "data:" no
 * convite que os convidados abrem. Em modo demonstração as imagens enviadas
 * ficam como data:image/blob:, então elas são aceitas só onde viram mídia.
 */
export function safeLink(url: string | null | undefined): string {
  const s = (url ?? '').trim()
  if (!s) return ''
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : ''
  } catch {
    // sem protocolo (ex.: "www.loja.com.br/lista"): trata como https
    return /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(s) ? safeLink(`https://${s}`) : ''
  }
}

/** Para src de imagem, vídeo e áudio: http(s), blob: e data: de mídia. */
export function safeMedia(url: string | null | undefined): string {
  const s = (url ?? '').trim()
  if (/^data:(image|video|audio)\/[\w.+-]+[;,]/i.test(s) || /^blob:/i.test(s)) return s
  return safeLink(s)
}
