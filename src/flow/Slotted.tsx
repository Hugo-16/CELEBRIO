import type { ReactNode } from 'react'

/**
 * Mostra um texto traduzido com um trecho em destaque no lugar do marcador
 * (ex.: "Modelos para {event}" com o evento em letra cursiva). A posição do
 * destaque muda de idioma para idioma, por isso ele vem do próprio texto.
 */
export function Slotted({ text, children }: { text: string; children: ReactNode }) {
  const m = /\{\w+\}/.exec(text)
  if (!m) return <>{text}</>
  return (
    <>
      {text.slice(0, m.index)}
      {children}
      {text.slice(m.index + m[0].length)}
    </>
  )
}
