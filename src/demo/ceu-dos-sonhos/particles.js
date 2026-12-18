// Sistema de partículas luminosas em <canvas> (uma única camada, sem eventos de toque).

function makeGlow() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,252,236,1)')
  grd.addColorStop(0.22, 'rgba(255,236,180,0.85)')
  grd.addColorStop(0.5, 'rgba(242,206,130,0.35)')
  grd.addColorStop(1, 'rgba(230,190,110,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  return c
}

function makeSpark() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 22)
  glow.addColorStop(0, 'rgba(255,240,195,0.9)')
  glow.addColorStop(1, 'rgba(255,220,150,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, 64, 64)
  g.fillStyle = 'rgba(255,250,232,1)'
  g.beginPath()
  g.moveTo(32, 2)
  g.quadraticCurveTo(35, 29, 62, 32)
  g.quadraticCurveTo(35, 35, 32, 62)
  g.quadraticCurveTo(29, 35, 2, 32)
  g.quadraticCurveTo(29, 29, 32, 2)
  g.fill()
  return c
}

export class Particles {
  constructor(canvas) {
    this.c = canvas
    this.ctx = canvas.getContext('2d')
    this.list = []
    this.glow = makeGlow()
    this.spark = makeSpark()
    this.w = 0
    this.h = 0
  }

  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.c.width = Math.round(w * dpr)
    this.c.height = Math.round(h * dpr)
    this.c.style.width = w + 'px'
    this.c.style.height = h + 'px'
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.w = w
    this.h = h
  }

  emit(x, y, o = {}) {
    const {
      count = 10,
      speed = 1.4,
      speedVar = 0.7,
      life = 900,
      lifeVar = 400,
      size = 7,
      sizeVar = 5,
      angle = 0,
      spread = Math.PI * 2,
      gravity = -0.012,
      spark = 0.3,
      radius = 0,
    } = o
    for (let i = 0; i < count; i++) {
      if (this.list.length > 700) this.list.shift()
      const a = angle + (Math.random() - 0.5) * spread
      const v = speed * (1 - speedVar + Math.random() * speedVar * 2)
      const r0 = radius * Math.random()
      this.list.push({
        x: x + Math.cos(a) * r0,
        y: y + Math.sin(a) * r0,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        g: gravity,
        age: 0,
        life: life + Math.random() * lifeVar,
        s: size + Math.random() * sizeVar,
        sp: Math.random() < spark,
        ph: Math.random() * 6.28,
        rot: Math.random() * 6.28,
      })
    }
  }

  step(dt) {
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.w, this.h)
    if (!this.list.length) return 0
    ctx.globalCompositeOperation = 'lighter'
    const k = dt / 16.67
    const damp = Math.pow(0.975, k)
    const next = []
    for (const p of this.list) {
      p.age += dt
      if (p.age >= p.life) continue
      p.vx *= damp
      p.vy = p.vy * damp + p.g * k
      p.x += p.vx * k
      p.y += p.vy * k
      const t = p.age / p.life
      const fade = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88
      const tw = 0.7 + 0.3 * Math.sin(p.age * 0.018 + p.ph)
      ctx.globalAlpha = Math.max(0, fade * tw)
      const s = p.s * (1 - t * 0.35)
      if (p.sp) {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot + t * 0.8)
        ctx.drawImage(this.spark, -s, -s, s * 2, s * 2)
        ctx.restore()
      } else {
        ctx.drawImage(this.glow, p.x - s, p.y - s, s * 2, s * 2)
      }
      next.push(p)
    }
    this.list = next
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    return next.length
  }
}
