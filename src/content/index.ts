import site from './site.json'
import type { Lang } from '../language'
import type { Highlight } from '../notes'
import { compare } from '../release-list'

// English ships with the entry chunk; Portuguese is a lazy chunk loaded on demand
// (`import('./pt')` in App), so an English visit never downloads it.
export { en } from './en'

export const links = {
  discord: 'https://discord.gg/moesuito',
  youtube: 'https://youtube.com/@moesuito',
}

type ByVersion = { version: string } & Record<Lang, Highlight[]>

/** The highlights written for a version, if somebody wrote them (site.json). */
export const highlightsFor = (version: string, lang: Lang) => (site.highlights as ByVersion[]).find((h) => h.version === version)?.[lang] ?? null

/** What comes after a version: the first plan newer than it. Nothing once every plan is out. */
export function nextAfter(version: string): ByVersion | null {
  // A plan "0.1.11" is out as soon as 0.1.11-beta is: compare the numbers only.
  const numbers = version.split('-')[0]
  return (site.next as ByVersion[]).filter((n) => compare(n.version, numbers) < 0).sort((a, b) => compare(b.version, a.version))[0] ?? null
}

export const nativeProgress = site.native as { updated: string; steps: ({ state: 'done' | 'now' | 'next' } & Record<Lang, string>)[] }

/** `0.1.10-beta` -> `0.1.10 beta` */
export const spoken = (version: string) => version.replace('-', ' ')

export function formatDate(iso: string, lang: Lang) {
  // A date without an hour is pinned to noon UTC, so that no time zone moves the day.
  const date = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
