import test from 'node:test'
import assert from 'node:assert/strict'
import { parseFrontMatter, requireKeys } from './frontmatter.mjs'

const doc = (body) => `---\n${body}\n---\n\n# Task\n`

test('preserves a hash inside an unquoted value', () => {
  const fm = parseFrontMatter(doc('id: M1\ntitle: Fix the #1 crash\ntrack: bench\nstage: 0'))
  assert.equal(fm.title, 'Fix the #1 crash')
})

test('preserves a hash inside a quoted value', () => {
  const fm = parseFrontMatter(doc('id: M1\ntitle: "Fix the #1 crash"\ntrack: bench\nstage: 0'))
  assert.equal(fm.title, 'Fix the #1 crash')
})

test('strips a trailing comment after whitespace', () => {
  const fm = parseFrontMatter(doc('id: M1\ntitle: Fix the crash # tracked separately\nstage: "2"'))
  assert.equal(fm.title, 'Fix the crash')
  assert.equal(fm.stage, '2')
})

test('strips a trailing comment after a quoted value', () => {
  const fm = parseFrontMatter(doc('id: M1\ntitle: "Fix the #1 crash" # see #42'))
  assert.equal(fm.title, 'Fix the #1 crash')
})

test('accepts hyphenated and underscored keys', () => {
  const fm = parseFrontMatter(
    doc('id: V3\nblocked-by: [V1, V2]\nrequires-gates: [G1]\nfeeds_gates: [G2]\nblocked_by: [M4]'),
  )
  assert.deepEqual(fm['blocked-by'], ['V1', 'V2'])
  assert.deepEqual(fm['requires-gates'], ['G1'])
  assert.deepEqual(fm['feeds_gates'], ['G2'])
  assert.deepEqual(fm.blocked_by, ['M4'])
})

test('keeps hashes in inline array values and ignores their trailing comment', () => {
  const fm = parseFrontMatter(doc('id: M1\nblocked-by: ["M1 # keep", M2] # note'))
  assert.deepEqual(fm['blocked-by'], ['M1 # keep', 'M2'])
})

test('skips full-line comments and returns null without front matter', () => {
  const fm = parseFrontMatter(doc('# a comment\nid: M1'))
  assert.equal(fm.id, 'M1')
  assert.equal(fm['# a comment'], undefined)
  assert.equal(parseFrontMatter('# just markdown\n'), null)
})

test('rejects missing required keys instead of returning undefined', () => {
  assert.throws(
    () => parseFrontMatter(doc('title: Only a title'), { required: ['id', 'title', 'track', 'stage'] }),
    /frontmatter: missing required keys: "id", "track", "stage"/,
  )
  assert.throws(
    () => parseFrontMatter(doc('id: M1\ntitle: No stage\ntrack: bench'), { required: ['id', 'title', 'track', 'stage'] }),
    /frontmatter: missing required key "stage"/,
  )
})

test('requireKeys names the document it rejected', () => {
  assert.throws(
    () => requireKeys({ id: 'M1' }, ['id', 'title'], 'V3-missing-title.md'),
    /V3-missing-title\.md: missing required key "title"/,
  )
})

test('rejects an unterminated quoted value', () => {
  assert.throws(() => parseFrontMatter(doc('title: "never closed')), /unterminated quoted value/)
})
