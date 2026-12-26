// What the site still needs by hand for the newest version. The version itself, the downloads and the changelog
// come from GitHub; the rest is one file, src/content/site.json. Run it after a release is out:
//
//   npm run version:check            exit 1 when something is missing
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { compare } from '../src/release-list.ts'

const languages = ['pt', 'en']
const numbers = (version) => version.split('-')[0]

/**
 * @param {{ version: string, date: string, body: string }} newest the newest release
 * @param {any} site src/content/site.json
 * @returns {string[]} what is missing, in words
 */
export function missing(newest, site) {
  const out = []
  const written = (list, where) => {
    for (const lang of languages) if (!list?.[lang]?.length) out.push(`${where}: the ${lang} texts are missing`)
    if (list && list.pt?.length !== list.en?.length) out.push(`${where}: ${list.pt?.length} points in Portuguese and ${list.en?.length} in English`)
  }
  const highlights = site.highlights.find((h) => h.version === newest.version)
  if (highlights) written(highlights, `highlights of ${newest.version}`)
  else out.push(`highlights: none for ${newest.version}; the home page shows the first points of the notes until somebody writes them`)

  const next = site.next.filter((n) => compare(n.version, numbers(newest.version)) < 0)
  if (next.length === 0) out.push(`next: no plan after ${newest.version}; the home page leaves that part out`)
  for (const plan of next) written(plan, `next ${plan.version}`)
  for (const plan of site.next.filter((n) => !next.includes(n))) out.push(`next: ${plan.version} is out already; remove its plan`)

  // A day of grace: the release's date is in UTC, and the one here is the writer's.
  const release = new Date(newest.date).getTime()
  if (new Date(site.native.updated).getTime() < release - 48 * 3600_000) out.push(`native: the progress is of ${site.native.updated}, before ${newest.version} (${newest.date.slice(0, 10)}); look at the steps and the date`)
  if (site.native.steps.filter((s) => s.state === 'now').length !== 1) out.push('native: exactly one step must be "now"')
  for (const half of ['Português', 'English']) if (!new RegExp(`^## ${half}\\s*$`, 'm').test(newest.body)) out.push(`release notes: ${newest.version} has no "## ${half}" half`)
  return out
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const read = (path) => JSON.parse(readFileSync(fileURLToPath(new URL(`../src/content/${path}`, import.meta.url)), 'utf8'))
  const newest = read('releases/newest.json')
  const list = missing(newest, read('site.json'))
  console.log(`Newest version in the snapshot: ${newest.version} (npm run releases asks GitHub again)`)
  for (const line of list) console.log(`  missing  ${line}`)
  if (list.length === 0) console.log('  nothing is missing in src/content/site.json')
  process.exitCode = list.length ? 1 : 0
}
