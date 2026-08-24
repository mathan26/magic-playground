const MAX = 900

const COLORS = ['#ff5e5b', '#ffb400', '#ffe74c', '#7ddc1f', '#00c2a8', '#3aa0ff', '#a86bff', '#ff6bd6']

function rand(a, b) {
  return a + Math.random() * (b - a)
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0]
}

function starPath(ctx, r) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.45
    const px = Math.cos(ang) * rad
    const py = Math.sin(ang) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

export class Particles {
  constructor() {
    this.list = []
  }

  _add(p) {
    if (this.list.length >= MAX) this.list.shift()
    this.list.push(p)
  }

  burst(x, y, color, n = 18) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2)
      const sp = rand(90, 320)
      const isStar = Math.random() < 0.4
      this._add({
        type: isStar ? 'star' : 'spark',
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: 260,
        drag: 1.6,
        life: 0,
        max: rand(0.6, 1.2),
        size: isStar ? rand(6, 13) : rand(2, 4.5),
        color: color || pick(COLORS),
        rot: rand(0, 6.28),
        vr: rand(-9, 9)
      })
    }
  }

  firework(x, y) {
    const base = pick(COLORS)
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + rand(-0.06, 0.06)
      const sp = rand(160, 420)
      this._add({
        type: 'spark',
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: 230,
        drag: 1.1,
        life: 0,
        max: rand(0.8, 1.5),
        size: rand(2, 4),
        color: Math.random() < 0.7 ? base : pick(COLORS),
        rot: 0,
        vr: 0
      })
    }
    this.burst(x, y, null, 10)
  }

  trail(x, y, hue) {
    this._add({
      type: 'trail',
      x: x + rand(-3, 3),
      y: y + rand(-3, 3),
      vx: rand(-12, 12),
      vy: rand(-12, 12),
      g: 0,
      drag: 0,
      life: 0,
      max: rand(0.5, 0.9),
      size: rand(4, 9),
      hue,
      rot: 0,
      vr: 0
    })
  }

  dust(x, y) {
    this._add({
      type: 'dust',
      x: x + rand(-8, 8),
      y: y + rand(-2, 6),
      vx: rand(-20, 20),
      vy: rand(-30, -6),
      g: 0,
      drag: 2,
      life: 0,
      max: rand(0.4, 0.7),
      size: rand(6, 12),
      color: '#cfcabc',
      rot: 0,
      vr: 0
    })
  }

  confetti(x, y, color) {
    for (let i = 0; i < 26; i++) {
      const a = rand(0, Math.PI * 2)
      const sp = rand(80, 340)
      this._add({
        type: 'confetti',
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - rand(40, 160),
        g: 420,
        drag: 0.8,
        life: 0,
        max: rand(0.9, 1.6),
        size: rand(5, 9),
        color: Math.random() < 0.6 && color ? color : pick(COLORS),
        rot: rand(0, 6.28),
        vr: rand(-12, 12)
      })
    }
  }

  update(dt) {
    const l = this.list
    for (let i = l.length - 1; i >= 0; i--) {
      const p = l[i]
      p.life += dt
      if (p.life >= p.max) {
        l.splice(i, 1)
        continue
      }
      p.vy += p.g * dt
      const dr = 1 / (1 + p.drag * dt)
      p.vx *= dr
      p.vy *= dr
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vr * dt
    }
  }

  draw(ctx) {
    for (const p of this.list) {
      const k = p.life / p.max
      const a = 1 - k
      ctx.save()
      if (p.type === 'spark' || p.type === 'trail') ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = p.type === 'dust' ? a * 0.5 : a
      if (p.type === 'star') {
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        starPath(ctx, p.size * (0.4 + 0.6 * a))
        ctx.fill()
      } else if (p.type === 'spark') {
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(p.size * a, 0.5), 0, 6.29)
        ctx.fill()
      } else if (p.type === 'trail') {
        ctx.fillStyle = `hsl(${p.hue}, 100%, 62%)`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, 6.29)
        ctx.fill()
      } else if (p.type === 'dust') {
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (0.5 + k), 0, 6.29)
        ctx.fill()
      } else {
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6)
      }
      ctx.restore()
    }
  }
}
