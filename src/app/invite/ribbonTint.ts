import { useEffect, useRef, useState, type RefObject } from 'react'
import { hexToRgb } from '../../lib/color'
import type { TemplateArt } from '../../content/templates'

/**
 * Troca a cor do laço da abertura em vídeo, quadro a quadro, na GPU (WebGL).
 * Não precisa de um vídeo por cor: o laço é a única coisa vermelha da cena
 * enquanto o convite está fechado, então dá para separá-lo do papel.
 *
 * Cada pixel é tratado como cor do laço × luz + o que não é laço (papel, brilho):
 *  - cores escuras: troca só a parte "cor do laço × luz", o que preserva as
 *    bordas, o brilho do cetim e a sombra no papel;
 *  - cores claras: a luz vem do brilho da foto, com sombras mais suaves, porque
 *    um cetim claro não escurece tanto quanto um vinho.
 * O filete dourado da fita e a fresta marrom entre as abas ficam como estão.
 */
const VERTEX = `attribute vec2 p; varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `precision highp float;
varying vec2 v;
uniform sampler2D frame;
uniform vec3 base;
uniform vec3 color;
uniform float on;
void main() {
  vec3 c = texture2D(frame, v).rgb;
  if (on < 0.5) { gl_FragColor = vec4(c, 1.0); return; }
  float red = c.r - max(c.g, c.b);
  float baseRed = base.r - max(base.g, base.b);
  float luma = dot(c, vec3(0.299, 0.587, 0.114));
  float target = dot(color, vec3(0.299, 0.587, 0.114));
  float notGold = 1.0 - smoothstep(0.05, 0.09, c.g - c.b);
  // o papel é levemente quente: esse restinho de vermelho não conta
  float s = max(0.0, red - 0.04 * (1.0 - smoothstep(0.04, 0.14, red))) / baseRed * notGold;
  vec3 rest = max(c - base * s, 0.0);
  float lit = s > 1.0 ? 1.0 + (s - 1.0) * (1.0 - 0.75 * target) : s;
  vec3 dark = color * lit + rest;
  float cover = smoothstep(0.16, 0.42, red / (c.r + 0.02)) * notGold;
  float shade = 0.38 + 0.68 * pow(clamp(luma / 0.42, 0.0, 1.3), 0.6);
  vec3 light = color * shade * cover + (rest + color * s * (1.0 - cover) * 0.5) * (1.0 - cover);
  gl_FragColor = vec4(clamp(mix(dark, light, smoothstep(0.12, 0.42, target)), 0.0, 1.0), 1.0);
}`

function createTint(canvas: HTMLCanvasElement, base: [number, number, number]) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.uniform3fv(gl.getUniformLocation(program, 'base'), base)
  const color = gl.getUniformLocation(program, 'color')
  const on = gl.getUniformLocation(program, 'on')
  return {
    draw(source: TexImageSource, hex: string, tinted: boolean) {
      const rgb = hexToRgb(hex) ?? [0, 0, 0]
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
      gl.uniform3f(color, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255)
      gl.uniform1f(on, tinted ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

/**
 * Liga o tingimento à abertura: antes do toque pinta o primeiro quadro (imagem);
 * depois, cada quadro do vídeo. 'off' = sem cor escolhida ou sem WebGL (fica o
 * laço original); 'pending' = ainda preparando (não mostrar o vinho antes da cor).
 */
export function useRibbonTint(canvas: RefObject<HTMLCanvasElement | null>, video: RefObject<HTMLVideoElement | null>, opening: TemplateArt['opening'], hex: string) {
  const { poster, ribbon } = opening
  const active = Boolean(hex && ribbon)
  const [state, setState] = useState<'pending' | 'ready' | 'failed'>('pending')
  const color = useRef(hex)
  const redraw = useRef<(() => void) | null>(null)

  useEffect(() => {
    color.current = hex
    redraw.current?.()
  }, [hex])

  useEffect(() => {
    const el = canvas.current
    const v = video.current
    if (!active || !ribbon || !el || !v) return
    let alive = true
    let raf = 0
    let tint: ReturnType<typeof createTint> = null
    const fail = () => alive && setState('failed')
    try {
      tint = createTint(el, ribbon.base)
    } catch {
      tint = null
    }
    if (!tint) {
      fail()
      return
    }
    const t = tint
    const paint = (source: TexImageSource, tinted: boolean) => {
      try {
        t.draw(source, color.current, tinted)
        setState('ready')
      } catch {
        fail()
      }
    }
    let playing = false
    const img = new Image()
    img.onload = () => {
      if (alive && !playing) paint(img, true)
    }
    img.onerror = fail
    img.src = poster
    const frame = (time: number) => {
      playing = true
      paint(v, time < ribbon.until)
    }
    redraw.current = () => {
      if (playing) frame(v.currentTime)
      else if (img.complete && img.naturalWidth) paint(img, true)
    }
    const rvfc = 'requestVideoFrameCallback' in v
    const tick = (_now?: number, meta?: { mediaTime: number }) => {
      if (!alive) return
      if (!v.paused && v.readyState >= 2) frame(meta?.mediaTime ?? v.currentTime)
      if (rvfc) v.requestVideoFrameCallback(tick)
      else raf = requestAnimationFrame(() => tick())
    }
    if (rvfc) v.requestVideoFrameCallback(tick)
    else tick()
    return () => {
      alive = false
      redraw.current = null
      cancelAnimationFrame(raf)
      setState('pending')
      // devolve a memória da GPU quando a abertura sai da tela
      window.setTimeout(() => !el.isConnected && t.destroy(), 0)
    }
  }, [active, canvas, video, poster, ribbon])

  return active ? state : 'off'
}
