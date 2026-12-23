import { useEffect, useRef } from 'react'
import { bordar, OURO_VELHO } from './bordado'

/** espessura da linha em % da largura do cetim */
const FIO = 0.26
/** letras miúdas pedem linha mais fina */
const FIO_MIUDO = 0.18

/**
 * Uma palavra bordada. O texto continua no HTML (leitor de tela, medidas e
 * quebra); o canvas fica por cima dele com os pontos de linha.
 * `reforco`: engrossa letras miúdas, em % da largura do cetim, para a linha caber.
 */
export function Bordado({ children, reforco = 0 }: { children: string; reforco?: number }) {
  const caixa = useRef<HTMLSpanElement>(null)
  const base = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = caixa.current!
    const pano = el.closest<HTMLElement>('.cg-cetim')!
    const c = document.createElement('canvas')
    c.setAttribute('aria-hidden', 'true')
    let vivo = true
    let feito = 0
    const desenhar = () => {
      const largura = pano.clientWidth
      if (!vivo || !largura || largura === feito) return
      feito = largura
      const css = getComputedStyle(el)
      const corpo = parseFloat(css.fontSize)
      // pelo menos 2x, para a linha aparecer também em telas comuns
      const escala = Math.min(3, Math.max(2, window.devicePixelRatio || 1))
      const folga = Math.ceil(corpo * 0.45)
      const L = el.offsetWidth + folga * 2
      const A = el.offsetHeight + folga * 2
      c.width = Math.round(L * escala)
      c.height = Math.round(A * escala)
      c.style.cssText = `left:${-folga}px;top:${-folga}px;width:${L}px;height:${A}px`
      const unidade = largura / 100
      bordar(
        c,
        (g) => {
          g.scale(escala, escala)
          g.font = `${css.fontStyle} ${css.fontWeight} ${corpo}px ${css.fontFamily}`
          g.textBaseline = 'alphabetic'
          const y = folga + base.current!.offsetTop
          g.fillText(children, folga, y)
          if (reforco) {
            g.lineWidth = reforco * unidade
            g.lineJoin = 'round'
            g.strokeText(children, folga, y)
          }
        },
        (reforco ? FIO_MIUDO : FIO) * unidade * escala,
        OURO_VELHO,
      )
      if (!c.parentNode) el.append(c)
      el.classList.add('is-bordado')
    }
    // a fonte precisa estar pronta antes de virar molde
    const css = getComputedStyle(el)
    void document.fonts.load(`${css.fontStyle} ${css.fontWeight} 40px ${css.fontFamily}`, children).then(desenhar, desenhar)
    let espera = 0
    const ro = new ResizeObserver(() => {
      clearTimeout(espera)
      espera = window.setTimeout(() => feito && desenhar(), 180)
    })
    ro.observe(pano)
    return () => {
      vivo = false
      clearTimeout(espera)
      ro.disconnect()
      c.remove()
      el.classList.remove('is-bordado')
    }
  }, [children, reforco])

  return (
    <span className="cg-bordado" ref={caixa}>
      {children}
      <span ref={base} className="cg-bordado__base" />
    </span>
  )
}
