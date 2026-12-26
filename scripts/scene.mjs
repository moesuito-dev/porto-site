// Draws the picture behind the top of the pages: our own drawing, after the launcher's background
// (night sky, striped sun, skyline, water, palms). Two files on one canvas: the scene, and the snow that
// lies on it, which the page shows only at Christmas (src/season.ts).
//
//   node scripts/scene.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const W = 2400
const H = 1200
const horizon = 900
const sun = { x: 1660, y: 730, r: 300 }
const n = (x) => Math.round(x * 10) / 10

function random(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

const rect = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`

function row(rnd, low, high, windows, snow) {
  let shape = ''
  let x = -20
  while (x < W) {
    const w = 38 + rnd() * 74
    const centre = 1 - Math.min(1, Math.abs(x - W * 0.6) / (W * 0.6))
    const h = low + rnd() * high * (0.4 + centre)
    const top = horizon - h
    shape += rect(x, top, w, h)
    const mast = rnd() < 0.25
    if (mast) shape += rect(x + w / 2, top - 26, 3, 26)
    if (windows) {
      for (let y = top + 14; y < horizon - 10; y += 15)
        for (let wx = x + 9; wx < x + w - 9; wx += 13)
          if (rnd() < 0.24) windows[rnd() < 0.26 ? 'cold' : 'warm'].push(rect(wx, y, 5, 6))
      if (snow) {
        // A drift on the roof: thicker in the middle, a little over the edge.
        const deep = 5 + rnd() * 6
        snow.push(`M${n(x - 2)} ${n(top + 4)}q${n(w * 0.08)} ${n(-deep)} ${n(w * 0.3)} ${n(-deep)}q${n(w * 0.2)} -3 ${n(w * 0.4)} 1q${n(w * 0.24)} 0 ${n(w * 0.3 + 4)} ${n(deep - 1)}q-6 5 -12 0t-12 1t-12 -1z`)
      }
    }
    x += w + (rnd() < 0.2 ? 16 : 1)
  }
  return shape
}

function palm(x, tall, size, lean) {
  const tx = x + lean
  const ty = H + 10 - tall
  let leaves = ''
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (1.08 + k * 0.105) + (k % 2 ? 0.07 : -0.04)
    const len = size * (0.82 + (k % 3) * 0.12)
    const ex = tx + Math.cos(a) * len
    const ey = ty + Math.sin(a) * len * 0.55 + len * (0.3 + Math.abs(Math.cos(a)) * 0.38)
    const mx = tx + Math.cos(a) * len * 0.55
    const my = ty + Math.sin(a) * len * 0.75
    leaves += `M${n(tx)} ${n(ty)}Q${n(mx)} ${n(my - size * 0.07)} ${n(ex)} ${n(ey)}Q${n(mx)} ${n(my + size * 0.11)} ${n(tx)} ${n(ty)}z`
  }
  return `<path d="M${n(x)} ${H + 10}Q${n(x + lean * 0.15)} ${n(H + 10 - tall * 0.55)} ${n(tx)} ${n(ty)}" fill="none" stroke="#0d0322" stroke-width="${n(size * 0.085)}" stroke-linecap="round"/><path d="${leaves}" fill="#0d0322"/>`
}

const sky = random(7)
let stars = ''
for (let i = 0; i < 150; i++) {
  const y = sky() * horizon * 0.6
  const s = sky() < 0.12 ? 3 : 2
  stars += `<path d="${rect(Math.floor(sky() * W), Math.floor(y), s, s)}" opacity="${n((0.2 + sky() * 0.7) * (1 - y / (horizon * 0.7)))}"/>`
}

const city = random(21)
const windows = { warm: [], cold: [] }
const snow = []
const back = row(city, 30, 125, null, null)
const front = row(city, 16, 88, windows, snow)

let bands = ''
for (let i = 0; i < 7; i++) {
  const t = i / 7
  bands += rect(sun.x - sun.r, sun.y + sun.r * (-0.22 + t * 0.85), sun.r * 2, 2 + t * 12)
}
const water = random(5)
let shine = ''
for (let i = 0; i < 26; i++) {
  const d = i / 26
  const w = sun.r * (1.75 - d * 0.95) * (0.55 + water() * 0.6)
  shine += `<path d="${rect(sun.x - w / 2 + Math.sin(i * 2.1) * 24, horizon + 7 + d * d * (H - horizon), w, 2.5 + d * 3)}" fill="${d < 0.4 ? '#ffb35c' : '#ff3cac'}" opacity="${n((0.6 - d * 0.45) * 10) / 10}"/>`
}

const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`
const scene = `${head}<defs>
<linearGradient id="k" x2="0" y2="1"><stop offset="0" stop-color="#0e0720"/><stop offset=".45" stop-color="#2b0c57"/><stop offset=".75" stop-color="#7d1b74"/><stop offset=".93" stop-color="#ee3a88"/><stop offset="1" stop-color="#ff8c42"/></linearGradient>
<linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset=".45" stop-color="#ff9a4d"/><stop offset=".85" stop-color="#ff3cac"/></linearGradient>
<radialGradient id="g"><stop offset=".28" stop-color="#ff8278" stop-opacity=".7"/><stop offset="1" stop-color="#ff3cac" stop-opacity="0"/></radialGradient>
<linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="#7a1c6e"/><stop offset=".3" stop-color="#34104f"/><stop offset="1" stop-color="#0e0720"/></linearGradient>
<mask id="m"><path d="${rect(0, 0, W, H)}" fill="#fff"/><path d="${bands}"/></mask></defs>
<path d="${rect(0, 0, W, horizon)}" fill="url(#k)"/><g fill="#fff">${stars}</g>
<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 2.1}" fill="url(#g)"/><circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="url(#s)" mask="url(#m)"/>
<path d="${back}" fill="#5a1766"/><path d="${front}" fill="#22083f"/>
<path d="${windows.warm.join('')}" fill="#ffcc5a" opacity=".75"/><path d="${windows.cold.join('')}" fill="#05d9e8" opacity=".6"/>
<path d="${rect(0, horizon, W, H - horizon)}" fill="url(#w)"/><path d="${rect(0, horizon, W, 2)}" fill="#ffbe78" opacity=".75"/>${shine}
${palm(2270, 800, 330, -80)}${palm(2100, 560, 240, 46)}</svg>
`
const drifts = `${head}<path d="${snow.join('')}" fill="#f1e9ff"/></svg>
`
const out = (name) => fileURLToPath(new URL(`../public/hero/${name}`, import.meta.url))
writeFileSync(out('night.svg'), scene)
writeFileSync(out('night-snow.svg'), drifts)
console.log(`night.svg ${Math.round(scene.length / 1024)} KB, night-snow.svg ${Math.round(drifts.length / 1024)} KB`)
