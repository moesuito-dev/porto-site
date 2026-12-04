// Post-build budget check: run `npm run build`, then `node scripts/check-bundle.mjs`.
// Dependency-free, Node 22 (uses only node:fs, node:path, node:url, node:zlib).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

const KiB = (bytes) => bytes / 1024
const fmt = (bytes) => `${KiB(bytes).toFixed(2)} KiB (${bytes} B gzip)`

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

const failures = []
function check(ok, message) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${message}`)
  if (!ok) failures.push(message)
}

let html
try {
  html = readFileSync(join(dist, 'index.html'), 'utf8')
} catch {
  console.error('dist/index.html not found. Run `npm run build` first.')
  process.exit(1)
}

const htmlRefs = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|woff2))"/g)].map((m) => m[1])
const entryRef = html.match(/<script[^>]+type="module"[^>]+src="([^"]+\.js)"/)?.[1]
if (!entryRef) {
  console.error('Could not find the module entry script in dist/index.html.')
  process.exit(1)
}
const refName = (url) => url.split('/').pop().replace(/\?.*$/, '')

const jsFiles = walk(dist)
  .filter((f) => f.endsWith('.js'))
  .map((f) => {
    const buf = readFileSync(f)
    return { file: f, name: relative(dist, f).replaceAll('\\', '/'), raw: buf.length, gzip: gzipSync(buf, { level: 9 }).length }
  })

const entry = jsFiles.find((j) => j.name.endsWith(refName(entryRef)))
const preloaded = htmlRefs
  .filter((r) => r.endsWith('.js') && r !== entryRef)
  .map((r) => jsFiles.find((j) => j.name.endsWith(refName(r))))
  .filter(Boolean)
const lazy = jsFiles.filter((j) => j !== entry && !preloaded.includes(j))
// PT content is a dynamic import of its own (`src/content/pt.ts`). Identify it by
// a sentence only the Portuguese corpus contains, so the check does not depend on
// hashed chunk names.
const ptMarker = 'Pular para o conteúdo'
const isPtChunk = (j) => readFileSync(j.file, 'utf8').includes(ptMarker)
const lazyContent = lazy.filter(isPtChunk)
const lazyTabs = lazy.filter((j) => !isPtChunk(j))

console.log('\nJS chunks')
for (const j of jsFiles) {
  const kind = j === entry ? 'entry' : preloaded.includes(j) ? 'preload' : isPtChunk(j) ? 'content' : 'lazy'
  console.log(`  ${kind.padEnd(7)} ${j.name.padEnd(44)} ${String(KiB(j.raw).toFixed(2)).padStart(7)} KiB raw  ${String(KiB(j.gzip).toFixed(2)).padStart(6)} KiB gzip`)
}

const initialGzip = (entry?.gzip ?? 0) + preloaded.reduce((sum, j) => sum + j.gzip, 0)
console.log(`\nInitial JS (entry + modulepreload): ${fmt(initialGzip)}`)
console.log(`Lazy PT content deferred:           ${fmt(lazyContent.reduce((sum, j) => sum + j.gzip, 0))}`)
console.log(`Lazy tab JS deferred:               ${fmt(lazyTabs.reduce((sum, j) => sum + j.gzip, 0))}`)

check(jsFiles.length >= 2, `at least 2 JS chunks exist (found ${jsFiles.length})`)
check(Boolean(entry), 'entry chunk resolved from dist/index.html')
check((entry?.gzip ?? Infinity) <= 100 * 1024, `entry JS gzip <= 100 KiB (${fmt(entry?.gzip ?? 0)})`)
check(initialGzip <= 100 * 1024, `initial entry + vendor JS gzip <= 100 KiB (${fmt(initialGzip)})`)
check(lazyTabs.length >= 1, `lazy tab chunks are separate (found ${lazyTabs.length})`)
check(lazyContent.length >= 1, `PT content is a separate lazy chunk (found ${lazyContent.length})`)

// The Portuguese corpus must not be reachable from what an English visit loads.
const initialSources = [entry, ...preloaded].filter(Boolean)
check(initialSources.every((j) => !isPtChunk(j)), 'initial JS does not inline the PT content')

// Fonts: only the two self-hosted Latin variable subsets may ship.
const fontFiles = walk(dist).filter((f) => f.endsWith('.woff2'))
console.log('\nFonts')
for (const f of fontFiles) console.log(`  ${relative(dist, f).replaceAll('\\', '/').padEnd(44)} ${String(KiB(statSync(f).size).toFixed(2)).padStart(7)} KiB`)
check(fontFiles.length <= 2, `at most 2 deployed font files (found ${fontFiles.length})`)

const deployedFontNames = fontFiles.map((f) => f.split(/[\\/]/).pop())
check(deployedFontNames.includes('inter-latin-wght-normal.woff2'), 'Inter Latin variable subset is deployed')
check(deployedFontNames.includes('jetbrains-mono-latin-wght-normal.woff2'), 'JetBrains Mono Latin variable subset is deployed')

const cssFiles = walk(dist).filter((f) => f.endsWith('.css'))
const css = cssFiles.map((f) => readFileSync(f, 'utf8')).join('\n')
const cssUrls = [...css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((m) => m[2])
const expectedBase = new URL(entryRef, 'http://x').pathname.split('/').slice(0, -2).join('/')
for (const font of ['inter-latin-wght-normal.woff2', 'jetbrains-mono-latin-wght-normal.woff2']) {
  const url = cssUrls.find((u) => u.endsWith(`/${font}`) || u.endsWith(font))
  check(Boolean(url), `CSS references ${font}`)
  if (url) {
    // Absolute URLs must be rebased with the configured base, relative ones keep the CSS location.
    const ok = url.startsWith('/') ? url.startsWith(`${expectedBase}/fonts/`) : true
    check(ok, `CSS URL for ${font} respects the base path (${url})`)
  }
}

const preloads = [...html.matchAll(/<link[^>]+rel="preload"[^>]*>/g)].map((m) => m[0]).filter((tag) => tag.includes('as="font"'))
console.log('\nFont preloads in dist/index.html')
for (const tag of preloads) console.log(`  ${tag}`)
check(preloads.length === 2, `exactly 2 font preload links (found ${preloads.length})`)
check(preloads.every((t) => t.includes('crossorigin') && t.includes('type="font/woff2"')), 'font preloads use crossorigin + type="font/woff2"')
check(preloads.every((t) => !t.includes('%BASE_URL%')), 'preload URLs have BASE_URL substituted')

if (failures.length) {
  console.error(`\n${failures.length} budget check(s) failed.`)
  process.exit(1)
}
console.log('\nAll bundle budget checks passed.')
