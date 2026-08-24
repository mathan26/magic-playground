import { SoundKit } from './audio.js'
import { Particles } from './particles.js'
import { Sky } from './sky.js'
import { Mice } from './mice.js'
import { Balloons } from './balloons.js'
import { LettersFX } from './keyboard.js'

const canvas = document.getElementById('game')
const ctx = canvas.getContext('2d')
const hint = document.getElementById('hint')
const muteBtn = document.getElementById('muteBtn')
const fsBtn = document.getElementById('fsBtn')

const sound = new SoundKit()
const particles = new Particles()
const sky = new Sky()
const mice = new Mice(6)
const balloons = new Balloons(7)
const letters = new LettersFX()

let W = 0
let H = 0

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  W = window.innerWidth
  H = window.innerHeight
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  canvas.style.width = W + 'px'
  canvas.style.height = H + 'px'
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  mice.resize(W, H)
}

window.addEventListener('resize', resize)
resize()

const pointer = { x: -9999, y: -9999 }
let hue = 0
let lastTrail = { x: 0, y: 0 }
let hintHidden = false

function firstGesture() {
  sound.ensure()
  if (!hintHidden) {
    hintHidden = true
    hint.classList.add('hide')
  }
}

setTimeout(() => {
  if (!hintHidden) {
    hintHidden = true
    hint.classList.add('hide')
  }
}, 10000)

window.addEventListener('pointermove', (e) => {
  pointer.x = e.clientX
  pointer.y = e.clientY
  mice.setPointer(pointer.x, pointer.y)

  const dx = e.clientX - lastTrail.x
  const dy = e.clientY - lastTrail.y
  if (dx * dx + dy * dy > 49) {
    lastTrail.x = e.clientX
    lastTrail.y = e.clientY
    for (let i = 0; i < 2; i++) {
      particles.trail(e.clientX, e.clientY, hue)
      hue = (hue + 5) % 360
    }
  }
})

canvas.addEventListener('pointerdown', (e) => {
  firstGesture()
  const b = balloons.hit(e.clientX, e.clientY)
  if (b) {
    balloons.remove(b)
    particles.confetti(e.clientX, e.clientY, b.color)
    sound.pop()
  } else {
    particles.burst(e.clientX, e.clientY, null, 12)
    sound.boop()
  }
})

canvas.addEventListener('contextmenu', (e) => e.preventDefault())

window.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
    e.preventDefault()
  }
  firstGesture()

  if (/^[a-zA-Z]$/.test(e.key)) {
    const p = letters.showLetter(e.key.toUpperCase(), W, H)
    particles.burst(p.x, p.y - 70, null, 26)
    sound.chime()
  } else if (/^[0-9]$/.test(e.key)) {
    const p = letters.showDigit(e.key, W, H)
    particles.burst(p.x, p.y - 40, null, 20)
    sound.chime()
  } else {
    particles.firework(W * 0.2 + Math.random() * W * 0.6, H * 0.25 + Math.random() * H * 0.35)
    sound.boop()
  }
})

muteBtn.addEventListener('click', () => {
  const willMute = !sound.muted
  sound.ensure()
  sound.setMuted(willMute)
  muteBtn.textContent = willMute ? '🔇' : '🔊'
})

fsBtn.addEventListener('click', () => {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      document.documentElement.requestFullscreen()
    }
  } catch (err) {}
})

let last = performance.now()

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.04)
  last = now
  const t = now / 1000

  mice.update(
    dt,
    () => sound.squeak(),
    (x, y) => particles.dust(x, y)
  )
  balloons.update(dt, W, H)
  letters.update(dt)
  particles.update(dt)

  sky.draw(ctx, W, H, t)
  balloons.draw(ctx)
  mice.draw(ctx)
  letters.draw(ctx)
  particles.draw(ctx)

  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
