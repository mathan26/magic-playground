import { PALETTE } from './data/alphabet.js'

function rand(a, b) {
  return a + Math.random() * (b - a)
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0]
}

export class Balloons {
  constructor(max = 7) {
    this.list = []
    this.max = max
    this.timer = 1
    this.seeded = false
  }

  ensureSeed(w, h) {
    if (this.seeded || w === 0) return
    this.seeded = true
    for (let i = 0; i < 3; i++) this.spawn(w, h, rand(h * 0.25, h * 0.85))
  }

  spawn(w, h, yOverride) {
    if (w < 120) return
    const r = rand(24, 36)
    const ph = rand(0, 6.28)
    const baseX = rand(r + 40, w - r - 40)
    this.list.push({
      baseX,
      x: baseX + Math.sin(ph) * 22,
      y: yOverride !== undefined ? yOverride : h + r + rand(0, 90),
      r,
      color: pick(PALETTE),
      ph,
      sway: rand(1, 2),
      spd: rand(26, 50)
    })
  }

  hit(x, y) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i]
      const dx = (x - b.x) / (b.r * 1.15)
      const dy = (y - b.y) / (b.r * 1.35)
      if (dx * dx + dy * dy <= 1) return b
    }
    return null
  }

  remove(b) {
    const i = this.list.indexOf(b)
    if (i >= 0) this.list.splice(i, 1)
  }

  update(dt, w, h) {
    this.ensureSeed(w, h)
    this.timer -= dt
    if (this.timer <= 0 && this.list.length < this.max) {
      this.spawn(w, h)
      this.timer = rand(1.6, 3.2)
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i]
      b.ph += dt * b.sway
      b.y -= b.spd * dt
      b.x = b.baseX + Math.sin(b.ph) * 22
      if (b.y < -b.r * 3) this.list.splice(i, 1)
    }
  }

  draw(ctx) {
    for (const b of this.list) {
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(Math.sin(b.ph) * 0.1)

      ctx.strokeStyle = 'rgba(80, 80, 110, 0.55)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, b.r)
      ctx.quadraticCurveTo(8, b.r + 32, -4, b.r + 64)
      ctx.stroke()

      ctx.fillStyle = b.color
      ctx.beginPath()
      ctx.moveTo(-6, b.r - 3)
      ctx.lineTo(6, b.r - 3)
      ctx.lineTo(0, b.r + 7)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.ellipse(0, 0, b.r * 0.82, b.r, 0, 0, 6.29)
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'
      ctx.beginPath()
      ctx.ellipse(-b.r * 0.28, -b.r * 0.42, b.r * 0.2, b.r * 0.32, -0.4, 0, 6.29)
      ctx.fill()

      ctx.restore()
    }
  }
}
