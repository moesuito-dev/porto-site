import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inBrazil } from '../src/language.ts'
import { blocks, half, highlightsOf } from '../src/notes.ts'
import { compare, pick, read } from '../src/release-list.ts'
import { pageAt, pageOfOldLink, pathOf } from '../src/routes.ts'
import { isChristmas } from '../src/season.ts'
import { found } from './check-names.mjs'
import { missing } from './check-version.mjs'
import { createHash } from 'node:crypto'

const files = 'https://github.com/moesuito-dev/porto-releases/releases/download'
const release = (tag, extra = {}) => ({
  tag_name: tag, draft: false, prerelease: tag.includes('-'), published_at: '2026-12-25T03:46:06Z', body: '',
  assets: [`Porto-Setup-${tag.slice(1)}.exe`, `Porto-Portable-${tag.slice(1)}.zip`].map((name) => ({ name, size: 213_451_115, browser_download_url: `${files}/${tag}/${name}` })),
  ...extra,
})

test('Christmas is from 1 December to 6 January, whatever the year', () => {
  const on = (y, m, d, h = 12) => isChristmas(new Date(y, m - 1, d, h))
  assert.deepEqual([on(2026, 11, 30, 23), on(2026, 12, 1, 0), on(2026, 12, 25), on(2027, 1, 6, 23), on(2027, 1, 7, 0), on(2027, 7, 1)], [false, true, true, true, false, false])
})

test('a Brazilian time zone means Brazil, any other does not', () => {
  for (const zone of ['America/Sao_Paulo', 'America/Manaus', 'America/Noronha', 'America/Rio_Branco', 'Brazil/East']) assert.ok(inBrazil(zone), zone)
  for (const zone of ['Europe/Lisbon', 'America/Argentina/Buenos_Aires', 'America/New_York', 'UTC', '']) assert.ok(!inBrazil(zone), zone)
})

test('versions are ordered by number; a finished one is the one to download', () => {
  const list = read([release('v0.1.9-beta'), release('v0.1.10-beta'), release('v0.2.0-beta', { draft: true }), release('nightly')])
  assert.deepEqual(list.map((r) => r.version), ['0.1.10-beta', '0.1.9-beta'])
  assert.equal(pick(list).installer.megabytes, 213)
  assert.equal(pick(read([release('v1.1.0-beta'), release('v1.0.0')])).version, '1.0.0')
  assert.ok(compare('0.1.11', '0.1.10') < 0)
})

test('files from anywhere but the releases repository are never offered', () => {
  const odd = release('v9.0.0')
  odd.assets.forEach((a) => (a.browser_download_url = 'https://example.com/x.exe'))
  assert.equal(pick(read([odd])), null)
})

const body = '## Português\n\nResumo.\n\n- **Ponto um.** Primeira frase. Segunda.\n- **Placas AMD: menos quedas.** Texto\n\n**Também mudou**\n- sem negrito\n\n## English\n\nSummary.\n\n- **Point one.** First.\n\n**SHA-256**\n\nPorto.exe\n`abc`\n'
test('the notes give the half of the language, without the checksums', () => {
  assert.equal(half(body, 'pt').text.split('\n')[0], 'Resumo.')
  assert.ok(!half(body, 'en').text.includes('abc'))
  assert.deepEqual(half('Only English.\n\n- one', 'pt'), { lang: 'en', text: 'Only English.\n\n- one' })
  assert.deepEqual(blocks(half(body, 'pt').text).map((b) => b.kind), ['text', 'list', 'title', 'list'])
  assert.deepEqual(highlightsOf(half(body, 'pt').text), [{ title: 'Ponto um', text: 'Primeira frase.' }, { title: 'Placas AMD: menos quedas', text: 'Texto' }])
})

test('addresses and pages', () => {
  const base = '/porto-site/'
  assert.deepEqual(['/porto-site/', '/porto-site', '/porto-site/native/', '/porto-site/native', '/porto-site/native/index.html', '/porto-site/nope/', '/other/'].map((p) => pageAt(p, base)), ['home', 'home', 'native', 'native', 'native', null, null])
  assert.equal(pathOf('about', base), '/porto-site/about/')
  assert.deepEqual([pageOfOldLink('#ranking'), pageOfOldLink('#advanced'), pageOfOldLink('#v0.1.9-beta'), pageOfOldLink('')], ['contributors', 'about', null, null])
})

test('the check of a new version says what is missing', () => {
  const points = [{ title: 'a', text: 'b' }]
  const site = { highlights: [{ version: '0.1.10-beta', pt: points, en: points }], next: [{ version: '0.1.11', pt: points, en: points }], native: { updated: '2026-12-25', steps: [{ state: 'now' }] } }
  const newest = { version: '0.1.10-beta', date: '2026-12-25T03:46:06Z', body }
  assert.deepEqual(missing(newest, site), [])
  const later = missing({ ...newest, version: '0.1.11-beta', date: '2026-12-29T01:00:00Z', body: 'English only' }, site).join('\n')
  for (const part of ['highlights: none for 0.1.11-beta', 'next: no plan', '0.1.11 is out already', 'native: the progress is of 2026-12-25', 'no "## Português" half']) assert.ok(later.includes(part), part)
})

test('a forbidden name is found in any spelling, and only as a whole word', () => {
  const names = new Set([createHash('sha256').update('badname').digest('hex').slice(0, 16)])
  assert.deepEqual(found('see the Bad-Name here', names), ['bad name'])
  assert.deepEqual(found('BADNAME_V2', names), ['badname'])
  assert.deepEqual(found('badnames', names), [])
})
