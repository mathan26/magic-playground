const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0]

export class SoundKit {
  constructor() {
    this.ctx = null
    this.master = null
    this.muted = false
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return false
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 1
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return true
  }

  setMuted(m) {
    this.muted = m
    if (!this.master) return
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(this.master.gain.value, t)
    this.master.gain.linearRampToValueAtTime(m ? 0 : 1, t + 0.08)
  }

  chime() {
    if (!this.ensure()) return
    const t = this.ctx.currentTime
    const f = PENTATONIC[(Math.random() * PENTATONIC.length) | 0]
    let out = this.master
    if (this.ctx.createStereoPanner) {
      const pan = this.ctx.createStereoPanner()
      pan.pan.value = Math.random() * 1.2 - 0.6
      pan.connect(this.master)
      out = pan
    }
    const o1 = this.ctx.createOscillator()
    const g1 = this.ctx.createGain()
    o1.type = 'triangle'
    o1.frequency.value = f
    g1.gain.setValueAtTime(0, t)
    g1.gain.linearRampToValueAtTime(0.22, t + 0.012)
    g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    o1.connect(g1)
    g1.connect(out)

    const o2 = this.ctx.createOscillator()
    const g2 = this.ctx.createGain()
    o2.type = 'sine'
    o2.frequency.value = f * 2
    g2.gain.setValueAtTime(0, t)
    g2.gain.linearRampToValueAtTime(0.07, t + 0.012)
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    o2.connect(g2)
    g2.connect(out)

    o1.start(t)
    o2.start(t)
    o1.stop(t + 1)
    o2.stop(t + 0.6)
  }

  pop() {
    if (!this.ensure()) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = 'square'
    o.frequency.setValueAtTime(520, t)
    o.frequency.exponentialRampToValueAtTime(120, t + 0.1)
    g.gain.setValueAtTime(0.22, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    o.connect(g)
    g.connect(this.master)
    o.start(t)
    o.stop(t + 0.14)
  }

  squeak() {
    if (!this.ensure()) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(850, t)
    o.frequency.linearRampToValueAtTime(1500, t + 0.07)
    o.frequency.linearRampToValueAtTime(650, t + 0.16)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.12, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    o.connect(g)
    g.connect(this.master)
    o.start(t)
    o.stop(t + 0.2)
  }

  boop() {
    if (!this.ensure()) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(480, t)
    o.frequency.exponentialRampToValueAtTime(760, t + 0.06)
    g.gain.setValueAtTime(0.16, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
    o.connect(g)
    g.connect(this.master)
    o.start(t)
    o.stop(t + 0.18)
  }
}
