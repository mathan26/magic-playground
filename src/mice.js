import { FONT } from './data/alphabet.js'

const WANDER = 0
const FLEE = 1
const PAUSE = 2

function rand(a, b) {
  return a + Math.random() * (b - a)
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v
}

class Mouse {
  constructor(w, h) {
    this.x = rand(60, w - 60)
    this.y = rand(h * 0.55, h - 60)
    this.state = WANDER
    this.timer = rand(0.5, 3)
    this.speed = rand(50, 85)
    this.dir = Math.random() < 0.5 ? 1 : -1
    this.bob = rand(0, 6.28)
    this.hop = 0
    this.fx = 1
    this.fy = 0
    this.dustAcc = 0
    this.pickTarget(w, h)
  }

  pickTarget(w, h) {
    this.tx = rand(50, w - 50)
    this.ty = rand(h * 0.55, h - 55)
    this.timer = rand(2, 5)
  }
}

export class Mice {
  constructor(count = 6) {
    this.count = count
    this.list = []
    this.w = 0
    this.h = 0
    this.pointer = { x: -9999, y: -9999 }
    this.squeakCd = 0
  }

  resize(w, h) {
    this.w = w
    this.h = h
    if (this.list.length === 0) {
      for (let i = 0; i < this.count; i++) this.list.push(new Mouse(w, h))
    } else {
      for (const m of this.list) {
        m.x = clamp(m.x, 30, w - 30)
        m.y = clamp(m.y, h * 0.5, h - 30)
      }
    }
  }

  setPointer(x, y) {
    this.pointer.x = x
    this.pointer.y = y
  }

  update(dt, onSqueak, onDust) {
    this.squeakCd -= dt
    const FLEE_R = 130
    const SAFE_R = 210

    for (const m of this.list) {
      m.timer -= dt
      if (m.state !== FLEE) m.hop = Math.max(0, m.hop - dt * 3)

      const dx = this.pointer.x - m.x
      const dy = this.pointer.y - m.y
      const d2 = dx * dx + dy * dy

      if (m.state !== FLEE && d2 < FLEE_R * FLEE_R) {
        m.state = FLEE
        m.timer = rand(0.7, 1.1)
        m.hop = 1
        if (this.squeakCd <= 0) {
          onSqueak()
          this.squeakCd = 0.18
        }
      }

      if (m.state === FLEE) {
        const dd = d2 > 1 ? Math.sqrt(d2) : 1
        m.fx = -dx / dd
        m.fy = -dy / dd
        m.dir = m.fx > 0 ? 1 : -1
        m.hop = Math.abs(Math.sin(m.bob * 0.8)) * 0.9

        m.x += m.fx * 380 * dt
        m.y += m.fy * 380 * dt
        m.bob += dt * 26

        m.dustAcc += dt
        if (m.dustAcc > 0.07) {
          m.dustAcc = 0
          onDust(m.x, m.y + 10)
        }

        const hitWall =
          m.x < 26 || m.x > this.w - 26 || m.y < this.h * 0.5 || m.y > this.h - 24
        if ((m.timer <= 0 && d2 > SAFE_R * SAFE_R) || hitWall) {
          m.state = WANDER
          m.speed = rand(50, 85)
          m.x = clamp(m.x, 30, this.w - 30)
          m.y = clamp(m.y, this.h * 0.52, this.h - 30)
          m.pickTarget(this.w, this.h)
        }
      } else if (m.state === PAUSE) {
        if (m.timer <= 0) {
          m.state = WANDER
          m.pickTarget(this.w, this.h)
        }
      } else {
        const tx = m.tx - m.x
        const ty = m.ty - m.y
        const dist = Math.sqrt(tx * tx + ty * ty)
        if (dist < 8 || m.timer <= 0) {
          if (dist < 8 && Math.random() < 0.35) {
            m.state = PAUSE
            m.timer = rand(0.6, 1.6)
          } else {
            m.pickTarget(this.w, this.h)
          }
        } else {
          m.x += (tx / dist) * m.speed * dt
          m.y += (ty / dist) * m.speed * dt
          m.dir = tx > 0 ? 1 : -1
          m.bob += dt * 9
        }
      }

      m.x = clamp(m.x, 20, this.w - 20)
      m.y = clamp(m.y, this.h * 0.48, this.h - 16)
    }
  }

  draw(ctx) {
    for (const m of this.list) {
      const bobY = Math.sin(m.bob) * (m.state === FLEE ? 4 : 2)
      const jump = m.hop * 14
      const sx = 1 - m.hop * 0.18
      const sy = 1 + m.hop * 0.28

      ctx.save()
      ctx.globalAlpha = 0.13
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.ellipse(m.x, m.y + 18, 18 * (1 - m.hop * 0.3), 5, 0, 0, 6.29)
      ctx.fill()
      ctx.restore()

      ctx.save()
      ctx.translate(m.x, m.y - bobY - jump)
      ctx.scale(m.dir * sx, sy)
      ctx.font = `40px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('🐭', 0, 0)
      ctx.restore()

      if (m.state === PAUSE) {
        ctx.save()
        ctx.globalAlpha = 0.75
        ctx.font = `bold 22px ${FONT}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#fff'
        ctx.strokeStyle = 'rgba(60,40,90,0.5)'
        ctx.lineWidth = 4
        const qy = m.y - 38 + Math.sin(m.bob * 3) * 2
        ctx.strokeText('?', m.x, qy)
        ctx.fillText('?', m.x, qy)
        ctx.restore()
      }
    }
  }
}
