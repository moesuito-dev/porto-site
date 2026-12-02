// Pulls the public progress data from a local checkout of the (private) porto repository
// into src/content/data.json: task IDs, titles, tracks, stages and states, and the gates.
// Nothing else crosses: no file paths, no issue text, and no people except the contributor
// ranking (scripts/ranking.mjs), which keeps only public GitHub logins and avatar URLs.
//
//   PORTO_DIR=../porto npm run sync        (default: ../porto)
//
// Task state: "done"/"dropped" come from the task files; "in-progress", "free", "blocked" and
// "needs-maintainer" come from the GitHub issues when the `gh` CLI is available and
// authenticated, otherwise every open task is reported as "open".
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { contributorRanking } from './ranking.mjs'

const porto = resolve(process.env.PORTO_DIR ?? '../porto')
if (!existsSync(join(porto, 'docs/tasks'))) {
  console.error(`porto checkout not found at ${porto}; set PORTO_DIR`)
  process.exit(1)
}

function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return null
  const out = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/)
    if (!kv) continue
    let v = kv[2].trim()
    if (v.startsWith('[')) v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^"|"$/g, '')).filter(Boolean)
    else v = v.replace(/^"|"$/g, '')
    out[kv[1]] = v
  }
  return out
}

const tasks = []
for (const dir of readdirSync(join(porto, 'docs/tasks'))) {
  const full = join(porto, 'docs/tasks', dir)
  if (!statSync(full).isDirectory()) continue
  for (const f of readdirSync(full)) {
    if (!/^[MEVN]\d{2}[a-z]?-.*\.md$/.test(f)) continue
    const fm = frontMatter(readFileSync(join(full, f), 'utf8'))
    if (!fm || fm.kind === 'parent') continue
    tasks.push({
      id: fm.id,
      title: fm.title,
      track: fm.track,
      stage: Number(fm.stage),
      status: fm.status,
      issue: Number(fm.issue),
      blockedBy: fm.blocked_by ?? [],
      gates: fm.requires_gates ?? [],
      feeds: fm.feeds_gates ?? [],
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
  console.warn('gh not available: open tasks are reported as "open"')
}

function liveState(issue) {
  const labels = issue.labels.map((l) => l.name)
  if (issue.state === 'closed') return 'done'
  if (labels.includes('in-progress') || issue.assignees.length > 0) return 'in-progress'
  if (labels.includes('needs-maintainer') && !labels.includes('ready')) return 'needs-maintainer'
  if (labels.includes('blocked') || issue.issue_dependencies_summary?.blocked_by > 0) return 'blocked'
  if (labels.includes('ready') || labels.includes('ready-for-human')) return 'free'
  return 'needs-maintainer'
}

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
    return { ...rest, state }
  })
  .sort((a, b) => order[a.track] - order[b.track] || a.id.localeCompare(b.id, 'en', { numeric: true }))

const gates = []
for (const line of readFileSync(join(porto, 'docs/STATUS.md'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\| ((?:G|R)\d) \| ([^|]+)\| ([^|]+)\|/)
  if (m) gates.push({ id: m[1], name: m[2].trim(), state: m[3].trim().replace(/\*/g, '') })
}

// Most recent merged PR across the public-facing repos; null when gh is unavailable.
function lastMergedPr(repo) {
  try {
    // `gh pr list` orders by creation, not by merge time: take a window and keep the latest merge.
    const prs = JSON.parse(
      execFileSync('gh', ['pr', 'list', '--repo', repo, '--state', 'merged', '--limit', '30', '--json', 'number,title,mergedAt,url'], {
        encoding: 'utf8',
      }),
    )
    const pr = prs.sort((x, y) => Date.parse(y.mergedAt) - Date.parse(x.mergedAt))[0]
    return pr ? { at: pr.mergedAt, repo, number: pr.number, title: pr.title, url: pr.url } : null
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
let ranking = null
const rankingStart = Date.now()
try {
  ranking = contributorRanking()
  console.log(`ranking: ${ranking.rows.length} people in ${((Date.now() - rankingStart) / 1000).toFixed(1)} s`)
} catch (e) {
  try {
    ranking = JSON.parse(readFileSync('src/content/data.json', 'utf8')).ranking ?? null
  } catch {
    /* no previous data */
  }
  console.warn(`ranking not refreshed (${String(e.message ?? e).split(/\r?\n/)[0].slice(0, 200)}); ${ranking ? 'kept the previous one' : 'none yet'}`)
}

const data = { syncedAt: new Date().toISOString(), lastMerge, tasks: out, gates, ranking }
writeFileSync('src/content/data.json', JSON.stringify(data, null, 2) + '\n')
const count = (s) => out.filter((t) => t.state === s).length
console.log(
  `synced ${out.length} tasks (done ${count('done')}, in progress ${count('in-progress')}, free ${count('free')}, blocked ${count('blocked')}, needs maintainer ${count('needs-maintainer')}) and ${gates.length} gates`,
)
