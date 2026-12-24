// Pulls the public progress data from a local checkout of the (private) porto repository
// into src/content/data.json: task IDs, tracks, stages and states, and the gates.
// Nothing else crosses: no titles (the page has its own plain labels, in src/content/en.ts and pt.ts),
// no links to the private repositories, no file paths, no issue text, and no people except the contributor
// ranking (scripts/ranking.mjs), which keeps only public GitHub logins and avatar URLs.
//
//   PORTO_DIR=../porto npm run sync        (default: ../porto)
//
// Task state: "done"/"dropped" come from the task files; "in-progress", "free", "blocked" and
// "needs-maintainer" come from the GitHub issues when the `gh` CLI is available and
// authenticated. If `gh` is unavailable the sync fails instead of regressing every open
// task to "open", unless SYNC_ALLOW_NO_GH=1 is set explicitly.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseFrontMatter, requireKeys } from './frontmatter.mjs'
import { contributorRanking } from './ranking.mjs'
import { trackCounts } from './track-counts.mjs'
import { assertPublic, validateData } from './validate-data.mjs'

const porto = resolve(process.env.PORTO_DIR ?? '../porto')
if (!existsSync(join(porto, 'docs/tasks'))) {
  console.error(`porto checkout not found at ${porto}; set PORTO_DIR`)
  process.exit(1)
}

const tasks = []
const parentIds = new Set() // a task may wait on a whole parent, which the page does not show
const parents = new Set() // issue numbers of the parent tasks: never claimed, so never counted
for (const dir of readdirSync(join(porto, 'docs/tasks'))) {
  const full = join(porto, 'docs/tasks', dir)
  if (!statSync(full).isDirectory()) continue
  for (const f of readdirSync(full)) {
    if (!/^[MEVN]\d{2,}[a-z]?-.*\.md$/.test(f)) continue
    const fm = parseFrontMatter(readFileSync(join(full, f), 'utf8'))
    if (fm?.kind === 'parent') {
      parents.add(Number(fm.issue))
      parentIds.add(fm.id)
    }
    if (!fm || fm.kind === 'parent') continue
    requireKeys(fm, ['id', 'track', 'stage'], f)
    const field = (key) => fm[key] ?? fm[key.replaceAll('_', '-')]
    tasks.push({
      id: fm.id,
      track: fm.track,
      stage: Number(fm.stage),
      status: fm.status,
      issue: Number(fm.issue),
      blockedBy: field('blocked_by') ?? [],
      gates: field('requires_gates') ?? [],
      feeds: field('feeds_gates') ?? [],
    })
  }
}

let issues = null
try {
  const raw = execFileSync('gh', ['api', 'repos/moesuito-dev/porto/issues?state=all&per_page=100', '--paginate', '--slurp'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  issues = new Map(JSON.parse(raw).flat().filter((i) => !i.pull_request).map((i) => [i.number, i]))
} catch {
  /* handled below: refuse to write unless explicitly allowed */
}
if (!issues && process.env.SYNC_ALLOW_NO_GH !== '1') {
  throw new Error('gh unavailable: refusing to regress live task states to "open"; set SYNC_ALLOW_NO_GH=1 to force')
}
if (!issues) console.warn('gh not available (SYNC_ALLOW_NO_GH=1): open tasks are reported as "open"')

function liveState(issue) {
  const labels = issue.labels.map((l) => l.name)
  if (issue.state === 'closed') return 'done'
  if (labels.includes('in-progress') || issue.assignees.length > 0) return 'in-progress'
  if (labels.includes('needs-maintainer') && !labels.includes('ready')) return 'needs-maintainer'
  if (labels.includes('blocked') || issue.issue_dependencies_summary?.blocked_by > 0) return 'blocked'
  if (labels.includes('ready') || labels.includes('ready-for-human')) return 'free'
  return 'needs-maintainer'
}

// The numbers of the progress card, from the issues themselves: counts only, never titles or links.
let counts = issues && trackCounts(issues.values(), parents, liveState)

const order = { bench: 0, study: 1, poc: 2, core: 3 }
const out = tasks
  .filter((t) => t.status !== 'dropped')
  .map((t) => {
    let state = t.status === 'done' ? 'done' : 'open'
    const issue = issues?.get(t.issue)
    if (state !== 'done' && issue) {
      state = liveState(issue)
      if (state === 'done') state = 'in-progress' // closed issue, but the closing PR has not set status: done yet
    }
    const { issue: _drop, ...rest } = t
    return { ...rest, blockedBy: rest.blockedBy.filter((id) => !parentIds.has(id)), state }
  })
  .sort((a, b) => order[a.track] - order[b.track] || a.id.localeCompare(b.id, 'en', { numeric: true }))

// STATUS.md qualifies some states ("green in ADR 0046's cell"): the site shows the state itself.
const gateState = (cell) => {
  const s = cell.trim().replace(/\*/g, '')
  return s.match(/^(green|red|at risk|in progress|not started)\b/)?.[1] ?? s
}
const gates = []
for (const line of readFileSync(join(porto, 'docs/STATUS.md'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\| ((?:G|R)\d) \| ([^|]+)\| ([^|]+)\|/)
  if (m) gates.push({ id: m[1], state: gateState(m[3]) })
}

// Most recent merged PR across the public-facing repos; null when gh is unavailable.
function lastMergedPr(repo) {
  try {
    // `gh pr list` orders by creation, not by merge time: take a window and keep the latest merge.
    const prs = JSON.parse(
      execFileSync('gh', ['pr', 'list', '--repo', repo, '--state', 'merged', '--limit', '100', '--json', 'number,mergedAt'], {
        encoding: 'utf8',
      }),
    )
    const pr = prs.sort((x, y) => Date.parse(y.mergedAt) - Date.parse(x.mergedAt))[0]
    return pr ? { at: pr.mergedAt, repo, number: pr.number } : null
  } catch {
    return null
  }
}
let lastMerge = null
for (const repo of ['moesuito-dev/porto', 'moesuito-dev/victory-native']) {
  const pr = lastMergedPr(repo)
  if (pr && (!lastMerge || Date.parse(pr.at) > Date.parse(lastMerge.at))) lastMerge = pr
}

// Contributor ranking over the four public-facing repositories. If gh fails, keep the last one.
let previousRanking = null
try {
  previousRanking = JSON.parse(readFileSync('src/content/data.json', 'utf8')).ranking ?? null
} catch {
  /* no previous data */
}
let ranking = null
const rankingStart = Date.now()
try {
  ranking = contributorRanking({ previous: previousRanking, porto })
  const pending = ranking.rows.flatMap((r) => r.list).filter((x) => x.difficulty === null).length
  console.log(`ranking: ${ranking.rows.length} people in ${((Date.now() - rankingStart) / 1000).toFixed(1)} s, ${pending} pull requests to grade`)
} catch (e) {
  ranking = previousRanking
  console.warn(`ranking not refreshed (${String(e.message ?? e).split(/\r?\n/)[0].slice(0, 200)}); ${ranking ? 'kept the previous one' : 'none yet'}`)
}

if (!counts) {
  try {
    counts = JSON.parse(readFileSync('src/content/data.json', 'utf8')).trackCounts
  } catch {
    /* no previous data */
  }
}
const data = { syncedAt: new Date().toISOString(), lastMerge, trackCounts: counts ?? undefined, tasks: out, gates, ranking }
// Refuse to publish broken data: a bad reference or state is a sync bug, not a page value.
validateData(out, gates)
assertPublic(data)
writeFileSync('src/content/data.json', JSON.stringify(data, null, 2) + '\n')
const count = (s) => out.filter((t) => t.state === s).length
const perTrack = Object.entries(counts ?? {}).map(([t, n]) => `${t} ${n.done}/${Object.values(n).reduce((a, b) => a + b, 0)}`)
console.log(
  `synced ${out.length} tasks (done ${count('done')}, in progress ${count('in-progress')}, free ${count('free')}, blocked ${count('blocked')}, needs maintainer ${count('needs-maintainer')}) and ${gates.length} gates; issues done: ${perTrack.join(', ')}`,
)
