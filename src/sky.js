function lerp(a, b, k) {
  return a + (b - a) * k
}

function hexRGB(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
}

function mix(c1, c2, k) {
  const a = hexRGB(c1)
  const b = hexRGB(c2)
  return `rgb(${Math.round(lerp(a[0], b[0], k))}, ${Math.round(lerp(a[1], b[1], k))}, ${Math.round(lerp(a[2], b[2], k))})`
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export class Sky {
  constructor() {
    this.cycle = 80
    this.stars = Array.from({ length: 70 }, () => ({
      nx: Math.random(),
      ny: Math.random() * 0.6,
      r: 0.6 + Math.random() * 1.3,
      ph: Math.random() * 6.28,
      sp: 1 + Math.random() * 2
    }))
    this.clouds = Array.from({ length: 5 }, () => ({
      nx: Math.random(),
      ny: 0.06 + Math.random() * 0.28,
      v: 6 + Math.random() * 10,
      s: 0.6 + Math.random() * 0.7
    }))
  }

  daylight(t) {
    const ph = (t % this.cycle) / this.cycle
    return clamp01(Math.cos(ph * Math.PI * 2) * 1.35 + 0.5)
  }

  draw(ctx, w, h, t) {
    const d = this.daylight(t)
    const n = 1 - d
    const ph = (t % this.cycle) / this.cycle

    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, mix('#8fd3ff', '#101643', n))
    g.addColorStop(1, mix('#e8f8ff', '#2b3670', n))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    if (n > 0.05) {
      for (const s of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph)
        ctx.globalAlpha = n * tw
        ctx.fillStyle = '#fff7d6'
        ctx.beginPath()
        ctx.arc(s.nx * w, s.ny * h, s.r, 0, 6.29)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    if (ph < 0.5) {
      const pr = ph / 0.5
      const sx = lerp(w * 0.08, w * 0.92, pr)
      const sy = h * 0.45 - Math.sin(pr * Math.PI) * h * 0.34
      ctx.fillStyle = 'rgba(255, 220, 90, 0.35)'
      ctx.beginPath()
      ctx.arc(sx, sy, 52, 0, 6.29)
      ctx.fill()
      ctx.fillStyle = '#ffd93d'
      ctx.beginPath()
      ctx.arc(sx, sy, 34, 0, 6.29)
      ctx.fill()
      ctx.fillStyle = '#ffe985'
      ctx.beginPath()
      ctx.arc(sx - 8, sy - 8, 24, 0, 6.29)
      ctx.fill()
    } else {
      const pr = (ph - 0.5) / 0.5
      const mx = lerp(w * 0.08, w * 0.92, pr)
      const my = h * 0.42 - Math.sin(pr * Math.PI) * h * 0.3
      ctx.fillStyle = 'rgba(255, 255, 240, 0.18)'
      ctx.beginPath()
      ctx.arc(mx, my, 48, 0, 6.29)
      ctx.fill()
      ctx.fillStyle = '#f4f1de'
      ctx.beginPath()
      ctx.arc(mx, my, 30, 0, 6.29)
      ctx.fill()
      ctx.fillStyle = 'rgba(180, 180, 160, 0.5)'
      ctx.beginPath()
      ctx.arc(mx - 9, my - 6, 6, 0, 6.29)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(mx + 8, my + 9, 4.5, 0, 6.29)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(mx + 4, my - 13, 3, 0, 6.29)
      ctx.fill()
    }

    ctx.fillStyle = `rgba(255, 255, 255, ${0.28 + 0.6 * d})`
    for (const c of this.clouds) {
      const cw = w + 240
      const cx = ((c.nx * cw + t * c.v) % cw) - 120
      const cy = c.ny * h
      const s = c.s
      ctx.beginPath()
      const puffs = [
        [-32, 8, 22],
        [0, -6, 30],
        [30, 8, 25]
      ]
      for (const [dx, dy, r] of puffs) {
        const px = cx + dx * s
        const py = cy + dy * s
        ctx.moveTo(px + r * s, py)
        ctx.arc(px, py, r * s, 0, 6.29)
      }
      ctx.fill()
    }

    ctx.fillStyle = mix('#7fd96f', '#1c3a24', n)
    ctx.beginPath()
    ctx.ellipse(w * 0.22, h * 1.18, w * 0.72, h * 0.34, 0, 0, 6.29)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(w * 0.88, h * 1.24, w * 0.66, h * 0.4, 0, 0, 6.29)
    ctx.fill()
  }
}
