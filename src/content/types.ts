// One shape for both languages: the type checker fails the build if a text is missing in one of them.
// Inside any text, **bold** and `code` are rendered.
import type { PageId } from '../routes'

export type { Lang } from '../language'
export type Track = 'bench' | 'study' | 'poc' | 'core'
export type TaskState = 'done' | 'in-progress' | 'free' | 'blocked' | 'needs-maintainer' | 'open'

export interface Titled {
  title: string
  text: string
}
/** The names of the repositories in the ranking's lists (see `repoNames` in vite.config.ts). */
export type RepoKey = 'porto' | 'engine' | 'old' | 'study' | 'site' | 'docs' | 'other'

export interface Content {
  meta: {
    pages: Record<PageId, { nav: string; title: string; description: string }>
    skip: string
    home: string
    menu: string
    pagesLabel: string
    language: string
    loading: string
    discord: string
    youtube: string
    github: string
    footer: string
    credits: string
    disclaimer: string
    greeting: string
    notFound: { title: string; text: string; back: string }
  }
  home: {
    title: [string, string]
    lead: string
    download: string
    portable: string
    system: string
    windowAlt: string
    news: { title: string; all: string }
    native: { title: string; text: string; more: string }
    next: { title: string; intro: string }
    pc: { title: string; rows: [string, string][]; before: { title: string; items: string[] } }
    talk: { title: string; text: string }
  }
  changelog: {
    title: string
    lead: string
    versions: string
    onlyEnglish: string
    notes: string
    installer: string
    portable: string
    files: string
  }
  lanes: { today: { name: string; steps: string[] }; native: { name: string; steps: string[] } }
  native: {
    title: string
    lead: string
    status: string
    updated: string
    onPage: string
    what: { title: string; text: string[]; aside: Titled }
    cost: { title: string; intro: string; text: string; chart: { title: string; ours: string; rest: string; note: string }; facts: Titled[] }
    measure: { title: string; intro: string; items: Titled[]; meter: Titled }
    one: { title: string; text: string; worked: { title: string; items: string[] }; failed: Titled; chart: { title: string; light: string; heavy: string; today: string; ours: string; note: string }; why: Titled }
    two: { title: string; text: string[]; drawing: { alt: string; sun: string; lit: string; shadow: string }; findings: string; solved: string; open: string; items: (Titled & { solved: boolean })[]; steps: string; states: Record<'done' | 'now' | 'next', string> }
    goal: { title: string; text: string; who: Titled[]; stays: Titled; promise: string }
  }
  about: {
    title: string
    lead: string
    onPage: string
    how: { title: string; steps: Titled[] }
    want: { title: string; intro: string; items: Titled[] }
    isNot: { title: string; items: string[] }
    credits: Titled
    technical: { title: string; intro: string; head: [string, string, string]; layers: [string, string, string][]; points: Titled[] }
    path: { title: string; intro: string; steps: Titled[]; tasks: string; tasksNote: string }
    faq: { title: string; items: { q: string; a: string }[] }
  }
  ranking: {
    title: string
    lead: string
    intro: string
    list: string
    help: { title: string; intro: string; items: Titled[]; cta: string }
    rules: string
    rule: string[]
    repos: Record<RepoKey, string>
    head: { points: string; pr: string; prs: string; review: string; reviews: string }
    detail: { size: string; difficulty: string; evidence: string; total: string; pending: string; reviewPoints: string; profile: string; hint: string }
    generated: string
    empty: string
    prizes: { title: string; intro: string; places: [string, string][] }
    scale: { title: string; intro: string; groups: { name: string; levels: [string, string][] }[] }
  }
}
