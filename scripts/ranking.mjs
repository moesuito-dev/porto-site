// Contributor ranking, computed at sync time (the page never calls the GitHub API).
//
// Rule (also written on the page):
//   - 1 point per merged pull request authored by the person, in the four repositories below;
//   - 0.5 point per merged pull request of someone else that the person reviewed, once per pull request;
//   - ties: whoever had a pull request merged first (people with reviews only go after, by login);
//   - excluded: moesuito (the maintainer; the agents also open PRs with that account) and bots.
//
// Only the public login and the public avatar URL are kept. The `gh` author object also carries the
// profile name: it is never read here, never stored.
import { execFileSync } from 'node:child_process'

export const RANKING_REPOS = ['moesuito-dev/porto', 'moesuito-dev/victory-native', 'moesuito-dev/porto-site', 'moesuito-dev/victory-native-prd']
const EXCLUDED = new Set(['moesuito'])
const REVIEW_POINTS = 0.5

function excluded(author) {
  const login = (author?.login ?? '').toLowerCase()
  return !login || EXCLUDED.has(login) || author.is_bot === true || login.includes('[bot]') || login.includes('dependabot')
}

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0) // ordinal, not locale: the same order on every machine

/** Pure: merged PRs (`number, author, mergedAt, reviews` as `gh pr list --json` gives them) -> ranked rows. */
export function rank(prs) {
  const people = new Map()
  const person = (login) => {
    if (!people.has(login)) people.set(login, { login, prs: 0, reviews: 0, first: null })
    return people.get(login)
  }
  for (const pr of prs) {
    const merged = pr.mergedAt ?? ''
    const authorLogin = pr.author?.login ?? ''
    if (!excluded(pr.author)) {
      const p = person(authorLogin)
      p.prs++
      if (merged && (p.first === null || merged < p.first)) p.first = merged
    }
    const reviewers = new Set()
    for (const rv of pr.reviews ?? []) {
      if (excluded(rv.author) || rv.author.login === authorLogin) continue
      reviewers.add(rv.author.login)
    }
    for (const login of reviewers) person(login).reviews++
  }
  const rows = [...people.values()]
    .map((p) => ({
      login: p.login,
      avatar: `https://github.com/${p.login}.png?size=96`,
      points: p.prs + REVIEW_POINTS * p.reviews,
      prs: p.prs,
      reviews: p.reviews,
      firstMerge: p.first,
    }))
    .filter((r) => r.points > 0)
    .sort(
      (a, b) =>
        b.points - a.points ||
        cmp(a.firstMerge ?? '9999', b.firstMerge ?? '9999') ||
        cmp(a.login.toLowerCase(), b.login.toLowerCase()),
    )
  return rows.map((r, i) => ({ rank: i + 1, ...r }))
}

/** Fetches every merged PR of the four repositories with `gh` and ranks them. Throws if any call fails. */
export function contributorRanking() {
  const prs = []
  for (const repo of RANKING_REPOS) {
    const raw = execFileSync(
      'gh',
      ['pr', 'list', '--repo', repo, '--state', 'merged', '--limit', '5000', '--json', 'number,author,mergedAt,reviews'],
      { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] },
    )
    prs.push(...JSON.parse(raw || '[]'))
  }
  return { generatedAt: new Date().toISOString(), repos: RANKING_REPOS, rows: rank(prs) }
}
