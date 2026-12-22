import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import './PhoneScrollbar.css'

/** menor tamanho do pegador, para continuar fácil de arrastar em convites longos */
const MIN_THUMB = 36

/**
 * Barra de rolagem fina do convite, por cima do conteúdo (a nativa tomava um
 * pedaço da largura da tela). É o primeiro filho do elemento que rola: assim a
 * roda do mouse e o dedo continuam funcionando em cima dela. Quem não tem roda
 * nem toque arrasta o indicador ou clica acima e abaixo dele. Some quando não há
 * o que rolar.
 */
export function PhoneScrollbar() {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const scroller = el.parentElement!
    const update = () => {
      const { clientHeight: view, scrollHeight: total, scrollTop } = scroller
      el.style.setProperty('--view', `${view}px`)
      const room = total - view
      el.hidden = room <= 1
      if (el.hidden) return
      const length = track.current!.clientHeight
      const size = Math.max(MIN_THUMB, (length * view) / total)
      const at = Math.min(1, Math.max(0, scrollTop / room)) * (length - size)
      thumb.current!.style.height = `${size}px`
      thumb.current!.style.transform = `translateY(${at}px)`
    }
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    // a altura muda quando fotos carregam, perguntas abrem ou o convite é editado
    const ro = new ResizeObserver(update)
    const watch = () => {
      ro.disconnect()
      ro.observe(scroller)
      for (const child of scroller.children) if (child !== el) ro.observe(child)
      update()
    }
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(scroller, { childList: true })
    return () => {
      scroller.removeEventListener('scroll', update)
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  /** clique fora do indicador: anda quase uma tela para aquele lado */
  const onTrack = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return
    e.preventDefault()
    const scroller = root.current!.parentElement!
    const down = e.clientY > thumb.current!.getBoundingClientRect().top
    scroller.scrollBy({ top: (down ? 0.85 : -0.85) * scroller.clientHeight })
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, top: root.current!.parentElement!.scrollTop }
    root.current!.classList.add('is-dragging')
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const scroller = root.current!.parentElement!
    // o celular pode estar reduzido na tela (cartões de modelo)
    const scale = scroller.getBoundingClientRect().height / scroller.offsetHeight || 1
    const run = track.current!.clientHeight - thumb.current!.offsetHeight
    if (run <= 0) return
    const moved = (e.clientY - drag.current.y) / scale / run
    scroller.scrollTo({ top: drag.current.top + moved * (scroller.scrollHeight - scroller.clientHeight), behavior: 'instant' })
  }
  const onUp = () => {
    drag.current = null
    root.current?.classList.remove('is-dragging')
  }

  return (
    <div ref={root} className="pbar" aria-hidden="true">
      <div ref={track} className="pbar__track" onPointerDown={onTrack}>
        <div ref={thumb} className="pbar__thumb" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      </div>
    </div>
  )
}
