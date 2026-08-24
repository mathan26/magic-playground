import { ALPHABET, PALETTE, FONT } from './data/alphabet.js'

function rand(a, b) {
  return a + Math.random() * (b - a)
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0]
}

function easeOutBack(k) {
  const c = 2.04
  const k1 = k - 1
  return 1 + (c + 1) * k1 * k1 * k1 + c * k1 * k1
}

const MAX_FX = 8

export class LettersFX {
  constructor() {
    this.list = []
  }

  _add(fx) {
    if (this.list.length >= MAX_FX) this.list.shift()
    this.list.push(fx)
    return { x: fx.x, y: fx.y }
  }

  showLetter(ch, w, h) {
    const info = ALPHABET[ch] || { word: '', emoji: '' }
    return this._add({
      kind: 'letter',
      ch,
      word: info.word,
      emoji: info.emoji,
      x: rand(w * 0.18, w * 0.82),
      y: rand(h * 0.3, h * 0.62),
      t: 0,
      life: 2.4,
      color: pick(PALETTE),
      rot: rand(-0.06, 0.06)
    })
  }

  showDigit(d, w, h) {
    return this._add({
      kind: 'digit',
      ch: d,
      count: Number(d),
      x: rand(w * 0.25, w * 0.75),
      y: rand(h * 0.3, h * 0.58),
      t: 0,
      life: 2.4,
      color: pick(PALETTE),
      rot: rand(-0.05, 0.05)
    })
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i]
      f.t += dt
      f.y -= 8 * dt
      if (f.t >= f.life) this.list.splice(i, 1)
    }
  }

  draw(ctx) {
    for (const f of this.list) {
      const k = Math.min(f.t / 0.45, 1)
      const s = easeOutBack(k)
      const alpha = f.t > f.life - 0.5 ? (f.life - f.t) / 0.5 : 1

      ctx.save()
      ctx.translate(f.x, f.y)
      ctx.rotate(f.rot + Math.sin(f.t * 3) * 0.02)
      ctx.scale(s, s)
      ctx.globalAlpha = alpha
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      if (f.kind === 'letter') {
        ctx.font = `bold 150px ${FONT}`
        ctx.lineWidth = 10
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'
        ctx.fillStyle = f.color
        ctx.strokeText(f.ch, 0, -75)
        ctx.fillText(f.ch, 0, -75)

        ctx.font = `115px ${FONT}`
        ctx.fillText(f.emoji, 0, 60)

        if (f.word) {
          ctx.font = `bold 42px ${FONT}`
          ctx.lineWidth = 7
          ctx.strokeStyle = 'rgba(60,40,90,0.45)'
          ctx.fillStyle = '#fff'
          ctx.strokeText(f.word, 0, 148)
          ctx.fillText(f.word, 0, 148)
        }
      } else {
        ctx.font = `bold 170px ${FONT}`
        ctx.lineWidth = 12
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'
        ctx.fillStyle = f.color
        ctx.strokeText(f.ch, 0, -45)
        ctx.fillText(f.ch, 0, -45)

        ctx.font = `36px ${FONT}`
        const startX = -(f.count - 1) * 26
        for (let i = 0; i < f.count; i++) {
          ctx.fillText('⭐', startX + i * 52, 95)
        }
      }
      ctx.restore()
    }
  }
}
