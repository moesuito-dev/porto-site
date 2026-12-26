// Takes the snapshot of the public releases that the page shows until GitHub answers, or when it does not:
// src/content/releases/all.json and newest.json. The publishing workflow runs it before every build.
//
//   npm run releases                 (GITHUB_TOKEN is used when it is set)
//
// It ends well when GitHub does not answer: the committed snapshot then stays.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { pick, read } from '../src/release-list.ts'

const out = (name) => fileURLToPath(new URL(`../src/content/releases/${name}`, import.meta.url))
const token = process.env.GITHUB_TOKEN
try {
  const answer = await fetch('https://api.github.com/repos/moesuito-dev/porto-releases/releases?per_page=100', {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'porto-site', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(20_000),
  })
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`)
  const list = read(await answer.json())
  const newest = pick(list)
  if (!newest) throw new Error('no version with an installer in the answer')
  writeFileSync(out('all.json'), `${JSON.stringify(list, null, 2)}\n`)
  writeFileSync(out('newest.json'), `${JSON.stringify(newest, null, 2)}\n`)
  console.log(`${list.length} versions; the newest is ${newest.version}`)
} catch (error) {
  console.warn(`::warning::snapshot of the releases not refreshed (${error.message}); the committed one stays`)
}
