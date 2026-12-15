import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useT } from '../../i18n'
import { hexToRgb, hsvToRgb, rgbToHex, rgbToHsv, type Rgb } from '../../lib/color'

/** Cores prontas: as três da marca, o papel do Laço de Cetim e tons que combinam com convites */
const SWATCHES = ['#742428', '#39418a', '#f5e1c1', '#e6dfd3', '#2e2626', '#8a6d3b', '#b08d57', '#6e8b68', '#a991c6', '#c97b84', '#1f2a44', '#ffffff', '#000000']

type Hsv = [number, number, number]
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

/**
 * Seletor de cor completo: espectro (saturação × brilho), faixa de matiz,
 * campos HEX e RGB e cores prontas. Tudo sai em HEX minúsculo (#rrggbb).
 */
export function ColorPicker({ value, onChange, onDone }: { value: string; onChange: (hex: string) => void; onDone?: () => void }) {
  const t = useT()
  const id = useId()
  const rgb = hexToRgb(value) ?? [116, 36, 40]
  // o HSV fica guardado aqui para a matiz não se perder em cinzas, branco e preto
  const [hsv, setHsv] = useState<Hsv>(() => rgbToHsv(rgb))
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    if (rgbToHex(hsvToRgb(...hsv)) !== value.toLowerCase()) {
      const next = rgbToHsv(rgb)
      // cinza não tem matiz: mantém a que estava
      setHsv(next[1] === 0 ? [hsv[0], 0, next[2]] : next)
    }
  }
  const [hexText, setHexText] = useState(rgbToHex(rgb))
  const [hexSeen, setHexSeen] = useState(value)
  if (hexSeen !== value) {
    setHexSeen(value)
    setHexText(rgbToHex(rgb))
  }

  const emitHsv = (next: Hsv) => {
    setHsv(next)
    const hex = rgbToHex(hsvToRgb(...next))
    setSeen(hex)
    onChange(hex)
  }
  const emitRgb = (next: Rgb) => onChange(rgbToHex(next))

  const area = useRef<HTMLDivElement>(null)
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = area.current!.getBoundingClientRect()
    emitHsv([hsv[0], clamp((e.clientX - box.left) / box.width), clamp(1 - (e.clientY - box.top) / box.height)])
  }
  const areaKeys = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    emitHsv([hsv[0], clamp(hsv[1] + m[0]), clamp(hsv[2] + m[1])])
  }

  const hue = `hsl(${Math.round(hsv[0])} 100% 50%)`
  const current = rgbToHex(rgb)

  return (
    <div className="cpk" role="group" aria-label={t('editor.picker.title')}>
      <div
        ref={area}
        className="cpk__area"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hue})` }}
        role="slider"
        tabIndex={0}
        aria-label={t('editor.picker.spectrum')}
        aria-valuetext={t('editor.picker.spectrumValue', { s: Math.round(hsv[1] * 100), v: Math.round(hsv[2] * 100) })}
        aria-valuenow={Math.round(hsv[1] * 100)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pick(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e)
        }}
        onKeyDown={areaKeys}
      >
        <span className="cpk__thumb" style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, background: current }} />
      </div>

      <div className="cpk__row">
        <span className="cpk__now" style={{ background: current }} aria-hidden="true" />
        <input
          className="cpk__hue"
          type="range"
          min={0}
          max={359}
          value={Math.round(hsv[0])}
          aria-label={t('editor.picker.hue')}
          onChange={(e) => emitHsv([Number(e.target.value), hsv[1] || 0.65, hsv[1] ? hsv[2] : Math.max(hsv[2], 0.55)])}
        />
      </div>

      <div className="cpk__fields">
        <label className="cpk__fld cpk__fld--hex">
          <span>HEX</span>
          <input
            id={`${id}-hex`}
            value={hexText}
            maxLength={7}
            spellCheck={false}
            autoCapitalize="off"
            onChange={(e) => {
              let v = e.target.value.trim()
              if (v && !v.startsWith('#')) v = `#${v}`
              setHexText(v)
              const c = hexToRgb(v)
              if (c && (v.length === 7 || v.length === 4)) emitRgb(c)
            }}
            onBlur={() => setHexText(current)}
          />
        </label>
        {(['R', 'G', 'B'] as const).map((ch, i) => (
          <label key={ch} className="cpk__fld">
            <span>{ch}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={255}
              value={rgb[i]}
              aria-label={t(`editor.picker.${ch}`)}
              onChange={(e) => {
                if (e.target.value === '') return
                const next = [...rgb] as Rgb
                next[i] = clamp(Math.round(Number(e.target.value)) || 0, 0, 255)
                emitRgb(next)
              }}
            />
          </label>
        ))}
      </div>

      <div className="cpk__swatches" role="group" aria-label={t('editor.picker.ready')}>
        {SWATCHES.map((s) => (
          <button key={s} type="button" className={`cpk__swatch ${s === current ? 'is-on' : ''}`} style={{ background: s }} aria-label={s} aria-pressed={s === current} onClick={() => onChange(s)} />
        ))}
      </div>

      {onDone && (
        <button type="button" className="btn btn--small cpk__done" onClick={onDone}>
          {t('editor.picker.done')}
        </button>
      )}
    </div>
  )
}
