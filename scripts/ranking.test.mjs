import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseCsv, rank, RANKING_REPOS, sizePoints, weekOf } from './ranking.mjs'

test('the fork where the code work lives is ranked', () => {
  // ADR 0051/0052 moved proofs of concept and studies to moesuito-dev/larp;
  // without it in the list every merge there scored zero (porto-site#24).
  assert.ok(RANKING_REPOS.includes('moesuito-dev/larp'))
  assert.ok(RANKING_REPOS.includes('moesuito-dev/porto-re'))
})

test('a merged pull request scores the same whatever its repository', () => {
  const pr = (repo, number, login, mergedAt) => ({
    repo,
    number,
    author: { login, is_bot: false },
    mergedAt,
    reviews: [],
  })
  const rows = rank([pr('larp', 3, 'someone', '2026-12-01T10:00:00Z'), pr('porto', 100, 'other', '2026-12-01T11:00:00Z')], {
    sizes: new Map([
      ['larp#3', 2],
      ['porto#100', 2],
    ]),
    grades: new Map(),
    reviewPoints: new Map(),
  })
  const someone = rows.find((r) => r.login === 'someone')
  assert.equal(someone.list.length, 1)
  assert.equal(someone.list[0].repo, 'larp')
  assert.equal(someone.list[0].total, 2)
})

test('size points: markdown counts half, generated files do not count, six is the cap', () => {
  assert.equal(sizePoints([{ filename: 'src/a.ts', additions: 250 }]), 1)
  assert.equal(sizePoints([{ filename: 'docs/a.md', additions: 500 }]), 1)
  assert.equal(sizePoints([{ filename: 'src/a.ts', additions: 200 }, { filename: 'package-lock.json', additions: 9000 }]), 0.8)
  assert.equal(sizePoints([{ filename: 'dist/bundle.min.js', additions: 9000 }]), 0)
  assert.equal(sizePoints([{ filename: 'src/a.ts', additions: 9000 }]), 6)
})

test('the maintainer, bots and bot-suffixed logins never enter the board', () => {
  const pr = (login, is_bot = false) => ({ repo: 'larp', number: 1, author: { login, is_bot }, mergedAt: '2026-12-01T10:00:00Z', reviews: [] })
  const rows = rank([pr('moesuito'), pr('dependabot[bot]'), pr('helper', true)], { sizes: new Map(), grades: new Map(), reviewPoints: new Map() })
  assert.equal(rows.length, 0)
})

test('paperwork: one point per person per week, the first merge takes it', () => {
  const pr = (number, mergedAt) => ({ repo: 'porto', number, author: { login: 'writer', is_bot: false }, mergedAt, reviews: [] })
  const rows = rank([pr(1, '2026-12-01T10:00:00Z'), pr(2, '2026-12-03T10:00:00Z'), pr(3, '2026-12-08T10:00:00Z')], {
    sizes: new Map(),
    grades: new Map([
      ['porto#1', { difficulty: 1, evidence: 1 }],
      ['porto#2', { difficulty: 0, evidence: 1 }],
      ['porto#3', { difficulty: 1, evidence: 1 }],
    ]),
    reviewPoints: new Map(),
  })
  const list = rows.find((r) => r.login === 'writer').list
  // Monday 2026-12-01 and Thursday 2026-12-03 share a week; Monday 2026-12-08 starts the next one.
  assert.equal(list.find((x) => x.number === 1).total, 1)
  assert.equal(list.find((x) => x.number === 2).total, 0)
  assert.equal(list.find((x) => x.number === 3).total, 1)
})

test('a review of someone else\'s merged pull request scores once per pull request', () => {
  const pr = {
    repo: 'larp',
    number: 5,
    author: { login: 'author', is_bot: false },
    mergedAt: '2026-12-01T10:00:00Z',
    reviews: [
      { author: { login: 'reviewer', is_bot: false } },
      { author: { login: 'reviewer', is_bot: false } }, // a second review on the same pull request counts once
      { author: { login: 'author', is_bot: false } }, // self-reviews never count
    ],
  }
  const rows = rank([pr], {
    sizes: new Map(),
    grades: new Map(),
    reviewPoints: new Map([['larp#5 reviewer', 3]]),
  })
  const reviewer = rows.find((r) => r.login === 'reviewer')
  assert.equal(reviewer.reviews, 1)
  assert.equal(reviewer.reviewPoints, 3)
  assert.equal(reviewer.points, 3)
})

test('reviews of paperwork only count real help: technical or tested with evidence, never cosmetic or uncategorized (porto-site#26)', () => {
  const mk = (number, author) => ({
    repo: 'porto',
    number,
    author: { login: author, is_bot: false },
    mergedAt: '2026-12-01T10:00:00Z',
    reviews: [{ author: { login: 'reviewer', is_bot: false } }],
  })
  const rows = rank(
    [mk(1, 'writer'), mk(2, 'writer'), mk(3, 'writer'), mk(4, 'dev'), mk(5, 'writer'), mk(6, 'writer'), mk(7, 'writer')],
    {
      sizes: new Map(),
      grades: new Map([
        ['porto#1', { difficulty: 0, evidence: 1 }],
        ['porto#2', { difficulty: 1, evidence: 1 }],
        ['porto#3', { difficulty: 1, evidence: 1 }],
        ['porto#4', { difficulty: 5, evidence: 2 }],
        ['porto#5', { difficulty: 1, evidence: 1 }],
        ['porto#6', { difficulty: 1, evidence: 1 }],
        ['porto#7', { difficulty: 0, evidence: 1 }],
      ]),
      reviewPoints: new Map(),
      reviewGrades: new Map([
        ['porto#1 reviewer', { points: 1, category: 'cosmetic' }],
        ['porto#2 reviewer', { points: 3, category: 'technical' }],
        ['porto#3 reviewer', { points: 1, category: '' }],
        ['porto#4 reviewer', { points: 1, category: 'cosmetic' }],
        ['porto#5 reviewer', { points: 3, category: 'tested' }],
        ['porto#6 reviewer', { points: 5, category: 'cosmetic' }],
        ['porto#7 reviewer', { points: 5, category: 'technical' }],
      ]),
    },
  )
  const reviewer = rows.find((r) => r.login === 'reviewer')
  // #1 cosmetic on paperwork, #3 uncategorized on paperwork and #6 (5 pts but mis-categorised)
  // earn 0; #2 technical keeps 3, #5 tested with evidence keeps 3, #7 technical keeps 5;
  // #4 is not paperwork, so its cosmetic point still counts.
  assert.equal(reviewer.reviewPoints, 12)
  assert.equal(reviewer.reviews, 7)
})

test('weekOf keys on the Monday of the week, in UTC', () => {
  assert.equal(weekOf('2026-12-06T23:00:00Z'), '2026-11-30') // a Sunday belongs to the week that started before
  assert.equal(weekOf('2026-12-07T00:00:00Z'), '2026-12-07')
})

test('parseCsv reads quoted fields with commas and doubled quotes', () => {
  const rows = parseCsv('repo,number,reason\nporto,1,"says ""hi"", then left"\n')
  assert.deepEqual(rows, [{ repo: 'porto', number: '1', reason: 'says "hi", then left' }])
})
