// Pure frontmatter parser for the task files in the private porto repository.
//
// The files use a small YAML subset: `key: value` lines between `---` fences, plus inline
// arrays such as `blocked-by: [V1, V2]`. Values may be quoted, and a `#` is only a comment
// when it starts a token after whitespace (` # note`), so titles such as "Fix the #1 crash"
// survive intact. Keys are kept as written: hyphenated (`blocked-by`) and underscored
// (`blocked_by`) keys are both preserved.

const KEY = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/

/** Index of the first `#` that starts a trailing comment, or -1. Quote-aware. */
function commentAt(value) {
  let quote = null
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (quote) {
      if (ch === '\\' && quote === '"') i++
      else if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '#' && i > 0 && /\s/.test(value[i - 1])) {
      const next = value[i + 1]
      // `#1`, `#42`, `#tag` are content; `# note` and a bare trailing `#` are comments.
      if (next === undefined || /\s/.test(next)) return i
    }
  }
  return -1
}

/** Quotes around the whole value are removed; a trailing comment after them is ignored. */
function parseQuoted(value) {
  const quote = value[0]
  let out = ''
  for (let i = 1; i < value.length; i++) {
    const ch = value[i]
    if (ch === '\\' && quote === '"' && i + 1 < value.length) {
      out += value[i + 1]
      i++
      continue
    }
    if (ch === quote) {
      const rest = value.slice(i + 1).trim()
      if (rest && !rest.startsWith('#')) {
        throw new Error(`frontmatter: unexpected text after quoted value: ${rest}`)
      }
      return out
    }
    out += ch
  }
  throw new Error(`frontmatter: unterminated quoted value: ${value}`)
}

/** Split an inline array body on top-level commas and unquote each item. */
function parseArray(body) {
  const items = []
  let current = ''
  let quote = null
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (quote) {
      current += ch
      if (ch === '\\' && quote === '"' && i + 1 < body.length) {
        current += body[++i]
      } else if (ch === quote) {
        quote = null
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }
    if (ch === ',') {
      items.push(current)
      current = ''
      continue
    }
    current += ch
  }
  items.push(current)
  return items
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => (item.startsWith('"') || item.startsWith("'") ? parseQuoted(item) : item))
}

function parseValue(raw) {
  let value = raw.trim()
  if (!value) return ''
  if (value.startsWith('"') || value.startsWith("'")) return parseQuoted(value)

  const comment = commentAt(value)
  if (comment !== -1) value = value.slice(0, comment).trim()

  if (value.startsWith('[')) {
    if (!value.endsWith(']')) throw new Error(`frontmatter: unterminated array: ${value}`)
    return parseArray(value.slice(1, -1))
  }
  return value
}

/**
 * Parse the front matter block of a Markdown document.
 * Returns null when the document has no `---` front matter block.
 *
 * @param {string} text
 * @param {{ required?: string[] }} [options]
 */
export function parseFrontMatter(text, { required = [] } = {}) {
  const source = typeof text === 'string' ? text.replace(/^\uFEFF/, '') : ''
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return null

  const out = {}
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const kv = line.match(KEY)
    if (!kv) continue
    out[kv[1]] = parseValue(kv[2])
  }

  requireKeys(out, required, 'frontmatter')
  return out
}

/**
 * Assert that a parsed front matter object has the required keys.
 * Throws a single error naming every missing key instead of letting `undefined`/`NaN`
 * reach the generated data.
 *
 * @param {Record<string, unknown>} frontMatter
 * @param {string[]} keys
 * @param {string} [label]
 */
export function requireKeys(frontMatter, keys, label = 'frontmatter') {
  const missing = keys.filter((key) => frontMatter[key] === undefined)
  if (missing.length === 1) throw new Error(`${label}: missing required key "${missing[0]}"`)
  if (missing.length > 1) throw new Error(`${label}: missing required keys: ${missing.map((key) => `"${key}"`).join(', ')}`)
  return frontMatter
}
