/**
 * Fontes que o casal pode escolher para cada tipo de texto do convite.
 * Todas são SIL Open Font License 1.1, auto-hospedadas via Fontsource
 * (nada vem do Google Fonts em tempo de execução). Cada uma só é baixada
 * quando aparece no convite ou no editor.
 */
export type FontKind = 'script' | 'serif' | 'sans'

export type FontOption = {
  id: string
  /** nome da família, como aparece no seletor */
  name: string
  kind: FontKind
  /** valor de font-family, com alternativas do sistema */
  stack: string
  load?: () => Promise<unknown>
}

const script = "'Segoe Script', cursive"
const serif = "Garamond, 'Times New Roman', serif"
const sans = "system-ui, -apple-system, 'Segoe UI', sans-serif"

export const FONTS: FontOption[] = [
  // cursivas
  { id: 'allura', name: 'Allura', kind: 'script', stack: `'Allura', ${script}` },
  { id: 'great-vibes', name: 'Great Vibes', kind: 'script', stack: `'Great Vibes', ${script}`, load: () => import('@fontsource/great-vibes/400.css') },
  { id: 'parisienne', name: 'Parisienne', kind: 'script', stack: `'Parisienne', ${script}`, load: () => import('@fontsource/parisienne/400.css') },
  { id: 'pinyon-script', name: 'Pinyon Script', kind: 'script', stack: `'Pinyon Script', ${script}`, load: () => import('@fontsource/pinyon-script/400.css') },
  { id: 'alex-brush', name: 'Alex Brush', kind: 'script', stack: `'Alex Brush', ${script}`, load: () => import('@fontsource/alex-brush/400.css') },
  { id: 'tangerine', name: 'Tangerine', kind: 'script', stack: `'Tangerine', ${script}`, load: () => import('@fontsource/tangerine/400.css') },
  { id: 'dancing-script', name: 'Dancing Script', kind: 'script', stack: `'Dancing Script', ${script}`, load: () => import('@fontsource/dancing-script/400.css') },
  // serifadas
  { id: 'cormorant', name: 'Cormorant Garamond', kind: 'serif', stack: `'Cormorant Garamond', ${serif}` },
  { id: 'playfair', name: 'Playfair Display', kind: 'serif', stack: `'Playfair Display', ${serif}`, load: () => import('@fontsource/playfair-display/400.css') },
  { id: 'eb-garamond', name: 'EB Garamond', kind: 'serif', stack: `'EB Garamond', ${serif}`, load: () => import('@fontsource/eb-garamond/400.css') },
  { id: 'libre-baskerville', name: 'Libre Baskerville', kind: 'serif', stack: `'Libre Baskerville', ${serif}`, load: () => import('@fontsource/libre-baskerville/400.css') },
  { id: 'lora', name: 'Lora', kind: 'serif', stack: `'Lora', ${serif}`, load: () => import('@fontsource/lora/400.css') },
  { id: 'cinzel', name: 'Cinzel', kind: 'serif', stack: `'Cinzel', ${serif}`, load: () => import('@fontsource/cinzel/400.css') },
  { id: 'marcellus', name: 'Marcellus', kind: 'serif', stack: `'Marcellus', ${serif}`, load: () => import('@fontsource/marcellus/400.css') },
  { id: 'italiana', name: 'Italiana', kind: 'serif', stack: `'Italiana', ${serif}`, load: () => import('@fontsource/italiana/400.css') },
  // sem serifa
  { id: 'dm-sans', name: 'DM Sans', kind: 'sans', stack: `'DM Sans Variable', 'DM Sans', ${sans}` },
  { id: 'montserrat', name: 'Montserrat', kind: 'sans', stack: `'Montserrat', ${sans}`, load: () => import('@fontsource/montserrat/400.css') },
  { id: 'raleway', name: 'Raleway', kind: 'sans', stack: `'Raleway', ${sans}`, load: () => import('@fontsource/raleway/400.css') },
  { id: 'josefin-sans', name: 'Josefin Sans', kind: 'sans', stack: `'Josefin Sans', ${sans}`, load: () => import('@fontsource/josefin-sans/400.css') },
  { id: 'jost', name: 'Jost', kind: 'sans', stack: `'Jost', ${sans}`, load: () => import('@fontsource/jost/400.css') },
]

export const FONT_KINDS: FontKind[] = ['script', 'serif', 'sans']

export const findFont = (id: string | undefined) => FONTS.find((f) => f.id === id)

const loaded = new Map<string, Promise<unknown>>()

/** Baixa a fonte (uma vez só). Fontes que o site já carrega não têm `load`. */
export function loadFont(id: string | undefined): Promise<unknown> {
  const f = findFont(id)
  if (!f?.load) return Promise.resolve()
  let p = loaded.get(f.id)
  if (!p) {
    p = f.load().catch(() => loaded.delete(f.id))
    loaded.set(f.id, p)
  }
  return p
}

/** Cor em HEX (#rgb ou #rrggbb). Qualquer outra coisa é descartada. */
export const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
export const isHexColor = (v: string) => HEX_COLOR.test(v.trim())
