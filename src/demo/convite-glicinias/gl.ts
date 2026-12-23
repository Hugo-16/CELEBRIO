/** WebGL2 mínimo para deformar UMA imagem numa malha. Sem biblioteca. */

export interface Malha {
  /** ajusta o canvas à tela e limpa; chame uma vez por quadro, antes de desenhar */
  limpar(): void
  /** desenha a malha com os uniforms dados */
  desenhar(uniforms: Record<string, number>): void
  destruir(): void
}

/** `ordem`: colunas da malha na ordem em que são pintadas (de trás para a frente) */
export function criarMalha(canvas: HTMLCanvasElement, img: HTMLImageElement, vs: string, fs: string, colunas: number, linhas: number, ordem?: (coluna: number) => number): Malha | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' })
  if (!gl) return null

  const shader = (tipo: number, fonte: string) => {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${fonte}`)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs))
  gl.bindAttribLocation(prog, 0, 'a_uv')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('convite: shader não compilou', gl.getProgramInfoLog(prog))
    return null
  }
  gl.useProgram(prog)

  const uv = new Float32Array((colunas + 1) * (linhas + 1) * 2)
  for (let j = 0, k = 0; j <= linhas; j++) for (let i = 0; i <= colunas; i++) uv.set([i / colunas, j / linhas], k++ * 2)
  const cols = Array.from({ length: colunas }, (_, i) => i)
  if (ordem) cols.sort((a, b) => ordem(a) - ordem(b))
  const idx = new Uint16Array(colunas * linhas * 6)
  let k = 0
  for (const i of cols)
    for (let j = 0; j < linhas; j++) {
      const a = j * (colunas + 1) + i
      const b = a + colunas + 1
      idx.set([a, b, a + 1, a + 1, b, b + 1], k)
      k += 6
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const locais = new Map<string, WebGLUniformLocation | null>()
  const local = (n: string) => {
    if (!locais.has(n)) locais.set(n, gl.getUniformLocation(prog, n))
    return locais.get(n)!
  }
  return {
    limpar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
    desenhar(uniforms) {
      for (const n in uniforms) gl.uniform1f(local(n), uniforms[n])
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
    },
    destruir() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

export const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
