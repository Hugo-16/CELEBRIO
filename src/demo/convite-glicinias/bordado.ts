/**
 * Bordado à mão, desenhado linha por linha a partir da própria letra.
 *
 * 1. A palavra vira uma máscara e cada pixel recebe a distância até a borda.
 * 2. A linha do meio de cada traço (onde a distância é máxima) dá o caminho da agulha.
 * 3. Em cada passo desse caminho sai um ponto de linha de uma borda à outra:
 *    ponto cheio, quase perpendicular, nos traços grossos; ponto haste, inclinado, nos finos.
 * A silhueta da fonte não muda: os pontos param na borda da letra.
 */

export interface Linha {
  /** cores do fio: fundo, corpo e brilho (0 a 255) */
  escuro: [number, number, number]
  corpo: [number, number, number]
  brilho: [number, number, number]
}

/** fio metálico em dourado envelhecido: bronze no fundo, champanhe na luz */
export const OURO_VELHO: Linha = { escuro: [86, 60, 32], corpo: [160, 123, 77], brilho: [243, 222, 182] }

/** luz do alto, à esquerda (a mesma do cetim) */
const LUZ = [-0.55, -0.835]

/** distância euclidiana exata até o pixel vazio mais próximo (Felzenszwalb) */
function distancia(dentro: Uint8Array, w: number, h: number) {
  const n = Math.max(w, h)
  const d = new Float32Array(w * h)
  for (let i = 0; i < d.length; i++) d[i] = dentro[i] ? 1e9 : 0
  const f = new Float32Array(n)
  const v = new Int32Array(n)
  const z = new Float32Array(n + 1)
  const passo = (ini: number, salto: number, m: number) => {
    for (let q = 0; q < m; q++) f[q] = d[ini + q * salto]
    let k = 0
    v[0] = 0
    z[0] = -1e12
    z[1] = 1e12
    for (let q = 1; q < m; q++) {
      let s = 0
      do {
        const r = v[k]
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r)
      } while (s <= z[k] && --k > -1)
      k++
      v[k] = q
      z[k] = s
      z[k + 1] = 1e12
    }
    k = 0
    for (let q = 0; q < m; q++) {
      while (z[k + 1] < q) k++
      d[ini + q * salto] = (q - v[k]) ** 2 + f[v[k]]
    }
  }
  for (let x = 0; x < w; x++) passo(x, w, h)
  for (let y = 0; y < h; y++) passo(y * w, 1, w)
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i])
  return d
}

/** média em caixa, duas vezes (≈ gaussiana) */
function suavizar(a: Float32Array, w: number, h: number, r: number) {
  const t = new Float32Array(a.length)
  const k = 1 / (2 * r + 1)
  for (let vez = 0; vez < 2; vez++) {
    for (let y = 0; y < h; y++) {
      let s = 0
      for (let x = -r; x < w; x++) {
        if (x + r < w) s += a[y * w + x + r]
        if (x - r - 1 >= 0) s -= a[y * w + x - r - 1]
        if (x >= 0) t[y * w + x] = s * k
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let y = -r; y < h; y++) {
        if (y + r < h) s += t[(y + r) * w + x]
        if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]
        if (y >= 0) a[y * w + x] = s * k
      }
    }
  }
}

/** sorteio estável: o bordado sai igual a cada visita */
function sorteio(semente: number) {
  let s = semente
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

/**
 * Borda o que `escrever` desenhar. `fio` é a espessura da linha em pixels do canvas.
 */
export function bordar(canvas: HTMLCanvasElement, escrever: (g: CanvasRenderingContext2D) => void, fio: number, linha: Linha) {
  const { width: w, height: h } = canvas
  const molde = document.createElement('canvas')
  molde.width = w
  molde.height = h
  const m = molde.getContext('2d', { willReadFrequently: true })!
  m.fillStyle = m.strokeStyle = '#000'
  escrever(m)
  const px = m.getImageData(0, 0, w, h).data
  const dentro = new Uint8Array(w * h)
  for (let i = 0; i < dentro.length; i++) dentro[i] = px[i * 4 + 3] > 110 ? 1 : 0
  const d = distancia(dentro, w, h)

  // direção que atravessa o traço, em cada ponto (tensor do gradiente)
  const xx = new Float32Array(w * h)
  const xy = new Float32Array(w * h)
  const yy = new Float32Array(w * h)
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      if (!dentro[i]) continue
      const gx = d[i + 1] - d[i - 1]
      const gy = d[i + w] - d[i - w]
      xx[i] = gx * gx
      xy[i] = gx * gy
      yy[i] = gy * gy
    }
  const raio = Math.max(1, Math.round(fio * 0.9))
  for (const t of [xx, xy, yy]) suavizar(t, w, h, raio)

  // caminho da agulha: o meio dos traços, em passos regulares
  const passo = fio * 0.74
  const casa = Math.max(1, passo)
  const gw = Math.ceil(w / casa) + 1
  const grade = new Map<number, number[]>()
  const pontos: { x: number; y: number; nx: number; ny: number; r: number }[] = []
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      if (!dentro[i]) continue
      const ang = 0.5 * Math.atan2(2 * xy[i], xx[i] - yy[i])
      const nx = Math.cos(ang)
      const ny = Math.sin(ang)
      const a = d[Math.round(y + ny * 1.45) * w + Math.round(x + nx * 1.45)]
      const b = d[Math.round(y - ny * 1.45) * w + Math.round(x - nx * 1.45)]
      if (!(d[i] >= a && d[i] >= b)) continue
      const cx = Math.floor(x / casa)
      const cy = Math.floor(y / casa)
      let perto = false
      for (let v = cy - 1; v <= cy + 1 && !perto; v++)
        for (let u = cx - 1; u <= cx + 1 && !perto; u++)
          for (const k of grade.get(v * gw + u) ?? []) if ((pontos[k].x - x) ** 2 + (pontos[k].y - y) ** 2 < passo * passo) perto = true
      if (perto) continue
      const c = cy * gw + cx
      if (!grade.has(c)) grade.set(c, [])
      grade.get(c)!.push(pontos.length)
      pontos.push({ x, y, nx, ny, r: d[i] })
    }

  const g = canvas.getContext('2d')!
  g.clearRect(0, 0, w, h)
  // o bordado pesa no tecido: sombra de contato e um fio de luz do outro lado
  const tinta = (cor: string) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const q = c.getContext('2d')!
    q.drawImage(molde, 0, 0)
    q.globalCompositeOperation = 'source-in'
    q.fillStyle = cor
    q.fillRect(0, 0, w, h)
    return c
  }
  const sombra = tinta('rgb(70 45 25)')
  const claro = tinta('rgb(255 250 238)')
  const borrada = (c: HTMLCanvasElement, dx: number, dy: number, blur: number, alfa: number, cor: string) => {
    g.save()
    g.globalAlpha = alfa
    // shadowBlur existe em todos os navegadores; ctx.filter não funciona no Safari
    g.shadowColor = cor
    g.shadowBlur = blur
    g.shadowOffsetX = dx + 10000
    g.shadowOffsetY = dy
    g.drawImage(c, -10000, 0)
    g.restore()
  }
  borrada(claro, -fio * 0.7, -fio * 0.9, fio * 1.2, 0.55, 'rgb(255 250 238)')
  borrada(sombra, fio * 0.9, fio * 1.5, fio * 3.4, 0.4, 'rgb(70 45 25)')
  borrada(sombra, fio * 0.4, fio * 0.65, fio * 0.9, 0.62, 'rgb(52 32 18)')
  // enchimento por baixo dos pontos
  g.globalAlpha = 0.92
  g.drawImage(tinta(`rgb(${linha.escuro})`), 0, 0)
  g.globalAlpha = 1

  const acaso = sorteio(7919)
  const cor = (l: number) => {
    const [a, b, t] = l < 0.5 ? [linha.escuro, linha.corpo, l * 2] : [linha.corpo, linha.brilho, l * 2 - 1]
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t))})`
  }
  g.lineCap = 'round'
  for (const p of pontos) {
    // 0 = traço fino (ponto haste), 1 = traço grosso (ponto cheio)
    const cheio = Math.min(1, Math.max(0, (p.r / fio - 0.7) / 1.1))
    const giro = (1 - cheio) * 1.02 + cheio * 0.3 + (acaso() - 0.5) * 0.12
    // o ponto pende sempre para o mesmo lado, como na mão de quem borda
    const s = p.ny > 0 || (p.ny === 0 && p.nx > 0) ? 1 : -1
    const c = Math.cos(giro)
    const n = Math.sin(giro)
    const ux = (p.nx * c - p.ny * n) * s
    const uy = (p.nx * n + p.ny * c) * s
    const limite = p.r / Math.max(0.35, c) + fio * 0.5
    const alcance = (dir: number) => {
      let t = 0
      while (t < limite) {
        const X = Math.round(p.x + ux * dir * (t + 0.5))
        const Y = Math.round(p.y + uy * dir * (t + 0.5))
        if (X < 0 || Y < 0 || X >= w || Y >= h || !dentro[Y * w + X]) break
        t += 0.5
      }
      return Math.max(0, t - fio * 0.3 + (acaso() - 0.5) * fio * 0.25)
    }
    const a = alcance(-1)
    const b = alcance(1)
    const tom = (acaso() - 0.5) * 0.14
    // fios atravessados à luz brilham mais que os alinhados com ela
    const seda = 1 - Math.abs(ux * LUZ[0] + uy * LUZ[1])
    const partes = Math.max(2, Math.min(9, Math.round((a + b) / (fio * 0.7))))
    g.lineWidth = fio * 0.98
    g.strokeStyle = cor(0.1)
    g.beginPath()
    g.moveTo(p.x - ux * a, p.y - uy * a)
    g.lineTo(p.x + ux * b, p.y + uy * b)
    g.stroke()
    g.lineWidth = fio * 0.6
    for (let k = 0; k < partes; k++) {
      const t0 = -a + ((a + b) * k) / partes
      const t1 = -a + ((a + b) * (k + 1)) / partes
      const e = ((k + 0.5) / partes) * 2 - 1 // -1 a 1 ao longo do ponto
      const inclina = e * (ux * LUZ[0] + uy * LUZ[1])
      const topo = Math.exp(-((e + 0.28 * Math.sign(ux * LUZ[0] + uy * LUZ[1]) * -1) ** 2) * 5)
      g.strokeStyle = cor(Math.min(1, Math.max(0, 0.36 + inclina * 0.36 + topo * (0.2 + seda * 0.42) - e * e * 0.12 + tom)))
      g.beginPath()
      g.moveTo(p.x + ux * t0, p.y + uy * t0)
      g.lineTo(p.x + ux * t1, p.y + uy * t1)
      g.stroke()
    }
  }
}
