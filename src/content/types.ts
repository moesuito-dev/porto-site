// One shape for both languages: the type checker fails the build if a text is missing in one of them.
// Inside any text, **bold** and `code` are rendered.

export type Lang = 'pt' | 'en'
export type Evidence = 'measured' | 'estimate' | 'target'
export type Track = 'bench' | 'study' | 'poc' | 'core'
export type TaskState = 'done' | 'in-progress' | 'free' | 'blocked' | 'needs-maintainer' | 'open'
export type GateState = 'green' | 'red' | 'at risk' | 'in progress' | 'not started'

export interface Stat {
  value: string
  label: string
  evidence: Evidence
}
export interface Titled {
  title: string
  text: string
}

export interface Content {
  meta: {
    htmlTitle: string
    description: string
    updated: string
    lastMerge: string
    tabs: Record<'simple' | 'advanced' | 'ranking', { label: string; hint: string }>
    tabsLabel: string
    home: string
    language: string
    skip: string
    discord: string
    youtube: string
    prd: string
    footer: string
    disclaimer: string
  }
  evidence: Record<Evidence, string>
  states: Record<TaskState, string>
  tracks: Record<Track, string>
  progress: {
    title: string
    done: string
    of: string
    tasks: string
    inProgressNow: string
    nothingInProgress: string
    gatesTitle: string
    gatesGreen: string
    gateStates: Record<GateState, string>
    note: string
    /** What each gate asks, in plain words (the tooltip of its pill). */
    gateHelp: Record<string, string>
  }
  ranking: {
    eyebrow: string
    title: string
    intro: string
    rule: string[]
    head: { points: string; pr: string; prs: string; review: string; reviews: string }
    detail: { size: string; difficulty: string; evidence: string; total: string; pending: string; reviewPoints: string; profile: string; hint: string }
    generated: string
    empty: string
    prizes: { title: string; intro: string; places: [string, string][] }
    scale: { title: string; intro: string; groups: { name: string; levels: [string, string][] }[] }
  }
  effort: { title: string; intro: string; head: [string, string, string, string]; rows: [string, string, string, string][] }
  simple: {
    hero: { eyebrow: string; title: string; lead: string; ctaAdvanced: string; ctaDiscord: string; ctaYoutube: string }
    download: { installer: string; portable: string; github: string; needs: string }
    now: { title: string; intro: string; items: (Titled & { tag: string })[] }
    base: { title: string; intro: string; items: Titled[]; note: string }
    analogy: { title: string; intro: string; today: Titled; porto: Titled; punch: string }
    why: { title: string; intro: string; stats: Stat[]; note: string }
    goals: { title: string; intro: string; items: (Titled & { evidence: Evidence })[] }
    road: { title: string; intro: string; stages: (Titled & { when: string })[] }
    decisions: { title: string; intro: string; items: (Titled & { id: string })[] }
    expect: { title: string; intro: string; items: string[] }
    notIs: { title: string; items: string[] }
    help: { title: string; intro: string; items: Titled[]; cta: string }
    faq: { title: string; items: { q: string; a: string }[] }
  }
  advanced: {
    intro: { title: string; lead: string }
    state: { title: string; intro: string; rows: { metric: string; value: string; evidence: Evidence }[]; note: string }
    base: { title: string; intro: string; points: Titled[] }
    approach: { title: string; intro: string; points: Titled[] }
    architecture: { title: string; intro: string; layers: { name: string; what: string; origin: string }[]; notes: string[] }
    memory: { title: string; intro: string; head: [string, string, string, string]; rows: [string, string, string, string][]; rules: string[] }
    rt: { title: string; intro: string; points: string[]; gates: { id: string; text: string }[] }
    work: {
      title: string
      intro: string
      tracks: { prefix: string; name: string; what: string; where: string }[]
      stages: { name: string; what: string; ends: string }[]
    }
    gates: { title: string; intro: string; head: [string, string, string, string, string]; items: { id: string; name: string; criterion: string; ifFails: string }[]; rule: string }
    path: { title: string; intro: string; chain: string[]; serial: Titled[] }
    tasks: {
      title: string
      intro: string
      allTracks: string
      allStates: string
      byTrack: string
      byState: string
      results: string
      empty: string
      /** A plain, public name for each task: the titles in the private repository are never published. */
      labels: Record<string, string>
    }
    decisions: { title: string; intro: string; items: { id: string; title: string; proposed?: boolean }[]; living: string }
    contribute: { title: string; intro: string; steps: Titled[]; rules: string[] }
    risks: { title: string; items: Titled[] }
    doNot: { title: string; intro: string; items: string[] }
  }
}
