import { useEffect, useState } from 'react'
import './Countdown.css'

type Props = {
  /** data e hora do evento em milissegundos */
  target: number
  labels: [string, string, string, string]
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Contagem regressiva em quatro cartões (dias, horas, minutos, segundos). Cada número novo cai no lugar. */
export function Countdown({ target, labels, className = '' }: Props) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const diff = Math.max(0, target - now)
  const values = [
    Math.floor(diff / 86400000),
    Math.floor(diff / 3600000) % 24,
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60,
  ]
  return (
    <div className={`cd ${className}`} role="timer" aria-live="off">
      {values.map((v, i) => (
        <div className="cd__unit" key={labels[i]}>
          <span className={`cd__tile${v > 99 ? ' cd__tile--wide' : ''}`}>
            <span className="cd__num" key={v}>
              {pad(v)}
            </span>
          </span>
          <span className="cd__label">{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

/** Junta data (AAAA-MM-DD) e hora (HH:MM, opcional) num instante local */
export function eventInstant(date: string, time = ''): number {
  const hm = /^(\d{1,2})(?:[:h.](\d{2}))?/.exec(time.trim())
  const hh = hm ? hm[1].padStart(2, '0') : '00'
  const mm = hm?.[2] ?? '00'
  return new Date(`${date}T${hh}:${mm}:00`).getTime()
}
