/**
 * Pérolas "assadas" pixel a pixel num canvas fora da tela, uma vez só.
 *
 * Cada sprite é uma esfera iluminada com:
 *  - luz principal suave vinda do alto à esquerda (difusa com "wrap");
 *  - reflexo do ambiente (estúdio claro em cima, chão quente embaixo) com
 *    Fresnel, que dá o brilho acetinado da borda;
 *  - madrepérola: película fina iridescente (rosa/verde/azulado) mais forte
 *    nos ângulos rasantes, com uma textura de nácar sutil;
 *  - dois brilhos especulares (um nítido e um largo) e um reflexo menor de
 *    "janela" embaixo à direita;
 *  - oclusão ambiente na borda e uma sombra de contato macia fora da esfera.
 *
 * Como a câmera é ortográfica e a luz é fixa, um sprite esférico é idêntico
 * a uma esfera 3D sombreada — e custa só um drawImage por pérola.
 */

export interface SpriteOptions {
  /** raio da esfera em pixels de tela (já com devicePixelRatio) */
  radius: number
  color: string
  seed: number
  iridescence: number
  /** 1 = frente; < 1 escurece (camada de trás) */
  brightness: number
  /** borda mais macia, como fora de foco (camada de trás) */
  softness: number
}

export interface PearlSprite {
  canvas: HTMLCanvasElement | OffscreenCanvas
  /** tamanho do sprite em px de tela; a esfera fica centrada */
  size: number
  /** raio da esfera dentro do sprite */
  radius: number
}

const PAD = 0.42 // margem em raios para a sombra de contato

export function bakePearl(o: SpriteOptions): PearlSprite {
  const R = Math.max(2, o.radius)
  const size = Math.ceil(R * 2 * (1 + PAD))
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
  const img = ctx.createImageData(size, size)
  const data = img.data
  const [br, bg, bb] = hexToLinear(o.color)
  const c = size / 2

  // luzes (y para cima, z para o observador)
  const L = norm(-0.48, 0.62, 0.62)
  const H = norm(L[0], L[1], L[2] + 1)
  const L2 = norm(0.62, -0.42, 0.66) // reflexo menor, de janela
  const H2 = norm(L2[0], L2[1], L2[2] + 1)

  const aa = (1.1 + o.softness * R * 0.18) / R
  const irid = o.iridescence
  const seed = o.seed

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px + 0.5 - c) / R
      const v = (py + 0.5 - c) / R
      const r2 = u * u + v * v
      const r = Math.sqrt(r2)
      const k = (py * size + px) * 4

      // sombra de contato macia (deslocada para baixo e à direita)
      const su = u - 0.1
      const sv = v - 0.2
      const sd = Math.sqrt(su * su + sv * sv)
      let shadowA = sd < 1.38 ? Math.pow(1 - smooth(0.7, 1.38, sd), 1.6) * 0.34 : 0

      const cover = 1 - smooth(1 - aa, 1 + aa * 0.6, r)
      if (cover <= 0) {
        writePixel(data, k, 0.11, 0.075, 0.05, shadowA * o.brightness)
        continue
      }
      const rc = Math.min(r, 0.9995)
      const nx = u / Math.max(r, 1e-6) * rc
      const ny = -v / Math.max(r, 1e-6) * rc
      const nz = Math.sqrt(Math.max(0, 1 - rc * rc))

      // difusa macia
      const ndl = nx * L[0] + ny * L[1] + nz * L[2]
      const wrap = Math.max(0, (ndl + 0.42) / 1.42)
      const diffuse = 0.14 + 0.9 * Math.pow(wrap, 1.6)
      // luz de preenchimento quente vinda de baixo (rebate do ambiente)
      const fill = Math.max(0, -ny) * 0.1 * (0.5 + 0.5 * nz)
      // oclusão na borda e embaixo
      const rim = 1 - nz
      const ao = 1 - 0.24 * rim * rim - 0.18 * Math.max(0, -ny) * rim

      // reflexo do ambiente: estúdio claro em cima, chão quente embaixo
      const ry = 2 * nz * ny // componente y do vetor refletido
      const sky = smooth(-0.35, 0.9, ry)
      const envR = 0.32 + 0.78 * sky
      const envG = 0.3 + 0.75 * sky
      const envB = 0.27 + 0.72 * sky
      const fres = 0.05 + 0.95 * Math.pow(rim, 4)

      // nácar: textura fina e película iridescente
      const nacre = valueNoise(u * 3.1 + seed * 13.7, v * 3.1 - seed * 7.1) - 0.5
      const nacre2 = valueNoise(u * 9 + seed * 3.3, v * 9 + seed) - 0.5
      const film = nz * 1.9 + nacre * 0.9 + seed * 0.37 + (nx - ny) * 0.25
      const iw = irid * (0.12 + 0.42 * Math.pow(rim, 1.1)) * (0.55 + 0.45 * wrap)
      const ir = 0.5 + 0.5 * Math.cos(6.2832 * (film + 0.0))
      const ig = 0.5 + 0.5 * Math.cos(6.2832 * (film + 0.36))
      const ib = 0.5 + 0.5 * Math.cos(6.2832 * (film + 0.67))

      // especulares
      const s1 = Math.max(0, nx * H[0] + ny * H[1] + nz * H[2])
      const s2 = Math.max(0, nx * H2[0] + ny * H2[1] + nz * H2[2])
      const spec = 1.25 * Math.pow(s1, 260) + 0.32 * Math.pow(s1, 40) + 0.12 * Math.pow(s1, 8) + 0.34 * Math.pow(s2, 90) + 0.05 * Math.pow(s2, 10)

      const tex = 1 + nacre2 * 0.035 + nacre * 0.03
      const lit = (diffuse + fill) * ao * tex * o.brightness
      let cr = br * lit
      let cg = bg * lit
      let cb = bb * lit
      // película iridescente: tinge sem escurecer
      cr = cr * (1 - iw) + cr * (0.55 + 0.9 * ir) * iw
      cg = cg * (1 - iw) + cg * (0.55 + 0.9 * ig) * iw
      cb = cb * (1 - iw) + cb * (0.55 + 0.9 * ib) * iw
      // ambiente + Fresnel (lustre acetinado)
      const envK = 0.32 * fres * o.brightness
      cr += envR * envK
      cg += envG * envK
      cb += envB * envK
      // brilho: levemente quente
      const sp = spec * (0.75 + 0.25 * o.brightness)
      cr += sp
      cg += sp * 0.985
      cb += sp * 0.95

      // combina a pérola por cima da sombra de contato
      const a = cover
      shadowA *= 1 - a
      const outA = a + shadowA
      const mix = (col: number, sh: number) => (tone(col) * a + sh * shadowA) / (outA || 1)
      writePixel(data, k, mix(cr, 0.11), mix(cg, 0.075), mix(cb, 0.05), outA)
    }
  }
  ctx.putImageData(img, 0, 0)
  return { canvas, size, radius: R }
}

export interface SpriteAtlas {
  canvas: HTMLCanvasElement | OffscreenCanvas
  /** posição (sx, sy) e lado de cada sprite no atlas, em px de tela */
  sx: Float32Array
  sy: Float32Array
  size: Float32Array
}

/**
 * Junta vários sprites numa só imagem (atlas): o navegador desenha todas as
 * pérolas a partir de uma única textura, sem trocas a cada drawImage.
 */
export function bakeAtlas(specs: SpriteOptions[]): SpriteAtlas {
  const sprites = specs.map(bakePearl)
  const maxW = 1024
  let x = 0
  let y = 0
  let rowH = 0
  const sx = new Float32Array(sprites.length)
  const sy = new Float32Array(sprites.length)
  const size = new Float32Array(sprites.length)
  sprites.forEach((sp, i) => {
    if (x + sp.size > maxW) {
      x = 0
      y += rowH + 1
      rowH = 0
    }
    sx[i] = x
    sy[i] = y
    size[i] = sp.size
    x += sp.size + 1
    rowH = Math.max(rowH, sp.size)
  })
  const canvas = makeCanvas(1)
  canvas.width = y === 0 ? Math.max(1, x) : maxW
  canvas.height = y + rowH
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  sprites.forEach((sp, i) => ctx.drawImage(sp.canvas as CanvasImageSource, sx[i], sy[i]))
  return { canvas, sx, sy, size }
}

function makeCanvas(size: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return c
  }
  return new OffscreenCanvas(size, size)
}

/** grava cor sRGB (0..1) com alfa; o ImageData não é pré-multiplicado */
function writePixel(d: Uint8ClampedArray, k: number, r: number, g: number, b: number, a: number) {
  d[k] = r * 255
  d[k + 1] = g * 255
  d[k + 2] = b * 255
  d[k + 3] = Math.max(0, Math.min(1, a)) * 255
}

/** mapeamento de tons com ombro suave e volta para sRGB */
function tone(x: number) {
  const t = x <= 0 ? 0 : x / (1 + 0.16 * x) * 1.16
  const c = Math.min(1, t)
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
}

function hexToLinear(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((ch) => ch + ch).join('') : h.padEnd(6, 'f')
  const n = parseInt(full.slice(0, 6), 16)
  const toLin = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return [toLin((n >> 16) & 255), toLin((n >> 8) & 255), toLin(n & 255)]
}

function norm(x: number, y: number, z: number): [number, number, number] {
  const m = Math.hypot(x, y, z)
  return [x / m, y / m, z / m]
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

function rnd(ix: number, iy: number) {
  const s = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function valueNoise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = rnd(ix, iy)
  const b = rnd(ix + 1, iy)
  const c = rnd(ix, iy + 1)
  const d = rnd(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}
