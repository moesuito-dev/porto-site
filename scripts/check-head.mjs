// Checks the metadata a shared link and a search engine read: the document head, robots.txt,
// sitemap.xml and the social card. Dependency-free, so it runs anywhere Node 22 runs:
//
//   npm run test:head
//
// It reads the source files (not dist/), because they are what gets committed.
import { readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const file = (name) => fileURLToPath(new URL(name, root))

const ORIGIN = 'https://moesuito-dev.github.io/porto-site/'
const SITEMAP_URL = `${ORIGIN}sitemap.xml`
const OG_IMAGE = `${ORIGIN}og.png`
const OG_WIDTH = 1200
const OG_HEIGHT = 630
const OG_MAX_BYTES = 300 * 1024
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const results = []
const check = (ok, label, detail = '') => results.push({ ok, label, detail })
const eq = (actual, expected, label) => check(actual === expected, label, actual === expected ? '' : `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)

function read(name) {
  try {
    return readFileSync(file(name), 'utf8')
  } catch {
    return null
  }
}

/** Content of the first `<meta>` whose `name` or `property` is `key`, in either attribute order. */
function meta(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const attrs = {}
    for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2]
    if ((attrs.name ?? attrs.property ?? '').toLowerCase() === key.toLowerCase()) return attrs.content ?? ''
  }
  return null
}

function link(html, rel) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const attrs = {}
    for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2]
    if ((attrs.rel ?? '').toLowerCase().split(/\s+/).includes(rel)) return attrs.href ?? ''
  }
  return null
}

// --- index.html -------------------------------------------------------------------------------
const html = read('index.html')
check(html !== null, 'index.html exists')

if (html !== null) {
  const robots = meta(html, 'robots') ?? ''
  check(!/noindex/i.test(robots), 'meta robots does not block indexing', robots ? `robots="${robots}"` : 'no meta robots (indexable)')

  const description = meta(html, 'description')
  const descLen = description?.length ?? 0
  check(descLen > 0 && descLen <= 160, 'description present and <= 160 characters', `length ${descLen}`)

  const canonical = link(html, 'canonical')
  eq(canonical, ORIGIN, 'canonical is the production URL')
  eq(meta(html, 'og:url'), ORIGIN, 'og:url is the production URL')
  eq(meta(html, 'og:image'), OG_IMAGE, 'og:image is the absolute OG card URL')
  eq(meta(html, 'twitter:card'), 'summary_large_image', 'twitter:card is summary_large_image')
  eq(meta(html, 'og:image:width'), String(OG_WIDTH), 'og:image:width')
  eq(meta(html, 'og:image:height'), String(OG_HEIGHT), 'og:image:height')

  check(Boolean(meta(html, 'og:title')), 'og:title present')
  check(Boolean(meta(html, 'twitter:title')), 'twitter:title present')
  check(Boolean(meta(html, 'twitter:image')), 'twitter:image present')
  check(Boolean(meta(html, 'og:site_name')), 'og:site_name present')
  check(Boolean(meta(html, 'og:locale')), 'og:locale present')
  check(Boolean(meta(html, 'og:locale:alternate')), 'og:locale:alternate present')
  check(Boolean(meta(html, 'og:image:alt')), 'og:image:alt present')

  const absolute = [...html.matchAll(/(?:href|src|content)\s*=\s*"(https?:\/\/[^"]+)"/gi)].map((m) => m[1])
  const foreign = absolute.filter((url) => !url.startsWith(ORIGIN))
  check(foreign.length === 0, 'absolute URLs use the production origin', foreign.length ? foreign.join(', ') : `${absolute.length} URL(s) under ${ORIGIN}`)
}

// --- public/og.png ----------------------------------------------------------------------------
const ogPath = file('public/og.png')
let og = null
try {
  og = statSync(ogPath)
} catch {
  /* reported below */
}
check(og !== null && og.size > 0, 'public/og.png exists and is not empty')

if (og !== null && og.size > 0) {
  const bytes = readFileSync(ogPath)
  check(bytes.subarray(0, 8).equals(PNG_SIGNATURE), 'public/og.png starts with the PNG signature', `first bytes ${bytes.subarray(0, 8).toString('hex')}`)

  const hasHeader = bytes.length >= 24 && bytes.toString('latin1', 12, 16) === 'IHDR'
  const width = hasHeader ? bytes.readUInt32BE(16) : 0
  const height = hasHeader ? bytes.readUInt32BE(20) : 0
  eq(`${width}x${height}`, `${OG_WIDTH}x${OG_HEIGHT}`, 'public/og.png is 1200x630')
  check(og.size <= OG_MAX_BYTES, 'public/og.png is under 300 KB', `${Math.round(og.size / 1024)} KB`)
}

// --- public/robots.txt ------------------------------------------------------------------------
const robotsTxt = read('public/robots.txt')
check(robotsTxt !== null, 'public/robots.txt exists')
if (robotsTxt !== null) {
  check(/^\s*User-agent:\s*\*\s*$/im.test(robotsTxt), 'robots.txt has a User-agent: * group')
  check(/^\s*Allow:\s*\/\s*$/im.test(robotsTxt), 'robots.txt allows all paths')
  check(new RegExp(`^\\s*Sitemap:\\s*${SITEMAP_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'im').test(robotsTxt), 'robots.txt points to the sitemap', SITEMAP_URL)
}

// --- public/sitemap.xml -----------------------------------------------------------------------
const sitemap = read('public/sitemap.xml')
check(sitemap !== null, 'public/sitemap.xml exists')
if (sitemap !== null) {
  check(/<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(sitemap), 'sitemap.xml uses the sitemap 0.9 namespace')
  check(sitemap.includes(`<loc>${ORIGIN}</loc>`), 'sitemap.xml lists the canonical URL', ORIGIN)
  check(!/<loc>https?:\/\/(?!moesuito-dev\.github\.io\/porto-site\/)/.test(sitemap), 'sitemap.xml only lists production URLs')
}

// --- summary ----------------------------------------------------------------------------------
for (const r of results) console.log(`  ${r.ok ? 'ok  ' : 'FAIL'} ${r.label}${r.detail ? ` (${r.detail})` : ''}`)
const failed = results.filter((r) => !r.ok).length
const passed = results.length - failed
console.log(`\ncheck-head: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
