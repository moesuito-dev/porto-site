// The notes of a release, as written on GitHub: a "## Português" half and a "## English" half, in the small
// part of Markdown we use there (paragraphs, bullets, **bold**, `code`, links).
import type { Lang } from './language'

export type Block = { kind: 'text' | 'title'; text: string } | { kind: 'list'; items: string[] }

/** The half in this language. The first versions were written only in English: `lang` says what came back. */
export function half(body: string, lang: Lang): { lang: Lang; text: string } {
  const parts = body.replace(/\r/g, '').split(/^##[ \t]+(Português|English)[ \t]*$/m)
  const of = (name: string) => {
    const at = parts.indexOf(name)
    return at < 0 ? null : parts[at + 1]
  }
  const own = of(lang === 'pt' ? 'Português' : 'English')
  const text = own ?? of('English') ?? body
  // The checksums are for the files on GitHub, not for reading.
  return { lang: own ? lang : 'en', text: text.split(/^\*\*SHA-256\*\*/m)[0].trim() }
}

export function blocks(text: string): Block[] {
  const out: Block[] = []
  for (const line of text.split('\n').map((l) => l.trim())) {
    if (!line) continue
    const last = out.at(-1)
    if (/^[-*] /.test(line)) {
      if (last?.kind === 'list') last.items.push(line.slice(2))
      else out.push({ kind: 'list', items: [line.slice(2)] })
    } else if (/^\*\*[^*]+\*\*$/.test(line)) out.push({ kind: 'title', text: line.slice(2, -2) })
    else out.push({ kind: 'text', text: line })
  }
  return out
}

export interface Highlight {
  title: string
  text: string
}

/** The first points of the notes as titles, for a version nobody has written highlights for yet. */
export function highlightsOf(text: string, most = 6): Highlight[] {
  const first = blocks(text).find((b) => b.kind === 'list')
  return (first?.kind === 'list' ? first.items : [])
    .map((item) => /^\*\*(.+?)\*\*[,.:]?\s*(.*)$/.exec(item))
    .filter((m) => m !== null)
    .slice(0, most)
    .map((m) => {
      const rest = m[2].replace(/\*\*/g, '')
      const sentence = /^.+?[.!?](?=\s|$)/.exec(rest)?.[0] ?? rest
      return { title: m[1].replace(/[.:]$/, ''), text: sentence }
    })
}
