# Tiny Magic Fingers ✨

*Where tiny fingers make magic.*

A keyboard & mouse playground game for little kids. Mash keys, chase mice, pop balloons!

**▶ Play now: https://tiny-magic-fingers.netlify.app/**

## Features

- **Magic keys** — press A–Z to see a big colorful letter with a picture and word (A → 🍎 Apple). Digits show counting stars. Any other key launches fireworks.
- **Musical mashing** — key sounds come from a pentatonic scale, so random smashing always sounds like music.
- **Scaredy mice** — cartoon mice wander around; move the cursor close and they squeak and sprint away leaving dust puffs.
- **Rainbow trail** — the cursor leaves a sparkly rainbow ribbon.
- **Balloon popping** — click/tap floating balloons for a confetti pop.
- **Living sky** — gentle day ↔ night cycle with sun, moon, clouds and twinkling stars over grassy hills.
- **Kid-proof** — every input does something fun, huge mute/fullscreen buttons, works on touch screens.

## Run it

```bash
npm install
npm run dev
```

Open the printed URL (usually http://localhost:5173).

## Build for sharing

```bash
npm run build
npm run preview
```

The `dist/` folder is the finished game. Because it uses ES modules, serve it with any static server (e.g. `npx serve dist`) instead of double-clicking index.html.

## Tweaking

| What | Where |
|---|---|
| Number of mice | `new Mice(6)` in `src/main.js` |
| Max balloons | `new Balloons(7)` in `src/main.js` |
| Day/night speed | `this.cycle` in `src/sky.js` (seconds per full cycle) |
| Words & pictures | `src/data/alphabet.js` |
| Colors | `PALETTE` in `src/data/alphabet.js`, `COLORS` in `src/particles.js` |
| Sounds | all synthesized in `src/audio.js` — no audio files needed |
