/** Utilitários de cor para gerar e ajustar a paleta do convite (tudo em HEX). */
export type Rgb = [number, number, number]

export function hexToRgb(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb
}

export const rgbToHex = (c: Rgb) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

/** mistura `a` com `b` (t = quanto de b) */
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Rgb

/** luminância relativa (WCAG) */
export function luminance([r, g, b]: Rgb) {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrast(a: Rgb, b: Rgb) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

function saturation([r, g, b]: Rgb) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  return max === 0 ? 0 : (max - min) / max
}

export type PaletteColors = { paper: string; ink: string; accent: string; soft: string }

const WHITE: Rgb = [253, 250, 245]
const DARK: Rgb = [30, 24, 26]

/** Paleta clara e legível a partir de uma cor de destaque */
export function paletteFromColor(hex: string): PaletteColors | null {
  let accent = hexToRgb(hex)
  if (!accent) return null
  const paper = mix(WHITE, accent, 0.07)
  // destaque precisa ler bem sobre o papel: escurece até ter contraste 3:1
  for (let i = 0; i < 10 && contrast(accent, paper) < 3; i++) accent = mix(accent, DARK, 0.15)
  const ink = mix(DARK, accent, 0.25)
  const soft = mix(WHITE, accent, 0.18)
  return { paper: rgbToHex(paper), ink: rgbToHex(ink), accent: rgbToHex(accent), soft: rgbToHex(soft) }
}

/** Cor marcante de uma imagem: agrupa os pixels e prefere tons saturados e médios */
export function dominantColor(data: Uint8ClampedArray): string | null {
  const buckets = new Map<number, { n: number; sum: Rgb }>()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    const c: Rgb = [data[i], data[i + 1], data[i + 2]]
    const key = ((c[0] >> 4) << 8) | ((c[1] >> 4) << 4) | (c[2] >> 4)
    const b = buckets.get(key) ?? { n: 0, sum: [0, 0, 0] as Rgb }
    b.n++
    b.sum = [b.sum[0] + c[0], b.sum[1] + c[1], b.sum[2] + c[2]]
    buckets.set(key, b)
  }
  let best: { score: number; c: Rgb } | null = null
  for (const { n, sum } of buckets.values()) {
    const c: Rgb = [sum[0] / n, sum[1] / n, sum[2] / n]
    const l = luminance(c)
    // fundos brancos/pretos quase não contam
    const mid = 1 - Math.abs(l - 0.3) * 1.6
    const score = n * (0.25 + saturation(c)) * Math.max(0.05, mid)
    if (!best || score > best.score) best = { score, c }
  }
  return best ? rgbToHex(best.c) : null
}

/** Lê a imagem (só no navegador, nada é enviado) e devolve a cor marcante */
export async function colorFromImage(file: File): Promise<string | null> {
  const bmp = await createImageBitmap(file)
  const s = Math.min(1, 96 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bmp.width * s))
  canvas.height = Math.max(1, Math.round(bmp.height * s))
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return dominantColor(ctx.getImageData(0, 0, canvas.width, canvas.height).data)
}

/** HSV (h 0–360, s e v 0–1) → RGB, para o seletor de espectro */
export function hsvToRgb(h: number, s: number, v: number): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return [f(5), f(3), f(1)].map((x) => Math.round(x * 255)) as Rgb
}

/** RGB → HSV (h 0–360, s e v 0–1) */
export function rgbToHsv([r, g, b]: Rgb): [number, number, number] {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const d = max - Math.min(R, G, B)
  let h = 0
  if (d) {
    if (max === R) h = ((G - B) / d) % 6
    else if (max === G) h = (B - R) / d + 2
    else h = (R - G) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return [h, max ? d / max : 0, max]
}
