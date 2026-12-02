// Turns the game's own play logs into rows for src/content/bench.json.
//
//   node scripts/bench-import.mjs <logs-folder> --gpu "RTX 4090" --cpu "Ryzen 7 7800X3D" --ram 32 --engine victory > rows.json
//
// Use it for tests that were already run (the Victory baseline), so nobody has to type them again.
// Reads the folder only. Nothing is uploaded, and no file names or folders end up in the output.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const dir = args.find((a) => !a.startsWith('--'))
const opt = (k, d = '') => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d }
if (!dir || !opt('gpu') || !opt('cpu') || !opt('ram')) {
  console.error('usage: node scripts/bench-import.mjs <logs-folder> --gpu "RTX 4090" --cpu "Ryzen 7 7800X3D" --ram 32 [--engine victory|porto] [--os Windows]')
  process.exit(1)
}
const engine = opt('engine', 'victory')
if (!['victory', 'porto'].includes(engine)) { console.error('--engine must be victory or porto'); process.exit(1) }

const ANSI = /\x1b\[[0-9;]*m/g
const SAMPLE = /^(\d{4}-\d\d-\d\dT[\d:.]+)Z\s+INFO victory_gpu::host: ([\d.]+) fps, ([\d.]+) ms\/frame/
const round = (v, d = 2) => +v.toFixed(d)

function parse(text) {
  const ms = []
  let all = 0, errors = 0, first = '', up = 'Nenhum', fg = 'Desligada', rt = 'Desligado', cons = ''
  for (const raw of text.split(/\r?\n/)) {
    if (raw.startsWith('# console=')) { const m = raw.match(/VICTORY_BVH_BUILDER=(\d)/); rt = m && m[1] === '1' ? 'Ligado' : 'Desligado'; continue }
    const line = raw.replace(ANSI, '')
    if (line.startsWith('upscaling')) {
      const tech = ['DLSS', 'FSR', 'XeSS'].find((t) => line.includes(t))
      const q = line.match(/the (\w+) scale/)
      up = tech ? `${tech} ${q ? q[1][0].toUpperCase() + q[1].slice(1) : ''}`.trim() : 'Nenhum'
      fg = /frame generation on/.test(line) ? 'Ligada' : 'Desligada'
    } else if (line.startsWith('console ') && !cons) cons = line.slice(8).trim()
    else if (line.includes(' ERROR ')) errors++
    if (line.includes('ms/frame')) {
      const m = line.match(SAMPLE)
      if (m) {
        all++
        if (!first) first = m[1].slice(0, 19)
        const d = line.match(/(\d+) draws\/frame/)
        if (d && +d[1] >= 100) ms.push(+m[3]) // menus and loading are left out
      }
    }
  }
  if (ms.length < 3) return null
  const fps = ms.map((m) => 1000 / m).sort((a, b) => a - b)
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
  return { first, up, fg, rt, cons, errors, fps: round(mean(fps)), ms: round(mean(ms)), low: round(fps[Math.floor(0.05 * fps.length)]), minutes: round((all * 5) / 60, 1) }
}

const rows = []
for (const name of readdirSync(dir).filter((n) => /^victory-.*\.log$/.test(n)).sort()) {
  const p = parse(readFileSync(join(dir, name), 'utf8'))
  if (!p) { console.error(`skipped (no gameplay samples): log #${rows.length + 1}`); continue }
  rows.push({
    id: createHash('sha1').update(name + p.first).digest('hex').slice(0, 12),
    t: createHash('sha256').update(opt('gpu') + opt('cpu') + opt('ram')).digest('hex').slice(0, 8), // same PC, same code; not reversible to a person
    date: p.first, engine, gpu: opt('gpu'), cpu: opt('cpu'), ram: +opt('ram'), os: opt('os', 'Windows'),
    up: p.up, fg: p.fg, rt: p.rt, console: p.cons || undefined,
    fps: p.fps, ms: p.ms, low: p.low, minutes: p.minutes, crash: false, errors: p.errors,
  })
}
console.log(JSON.stringify(rows, null, 1))
console.error(`${rows.length} test(s) read. Check them, then paste into the "sessions" list of src/content/bench.json and set "preview" to false when only real data is left.`)
