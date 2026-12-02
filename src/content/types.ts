// One shape for both languages: the type checker fails the build if a text is missing in one of them.
// Inside any text, **bold** and `code` are rendered.

export type Lang = 'pt' | 'en'
export type Evidence = 'measured' | 'estimate' | 'target'
export type Track = 'bench' | 'study' | 'poc' | 'core'
export type TaskState = 'done' | 'in-progress' | 'free' | 'blocked' | 'needs-maintainer' | 'open'

export interface Stat {
  value: string
  label: string
  evidence: Evidence
}
export interface Titled {
  title: string
  text: string
}

export interface BenchText {
  title: string
  intro: string
  preview: string
  how: string
  noData: string
  filterRt: [string, string, string]
  filterDays: [string, string, string]
  tiles: { testers: string; tests: string; hours: string; fps: string; ms: string; crashFree: string }
  world: { title: string; sub: string; median: string; range: string; worst: string; best: string; histNote: string }
  rt: { title: string; sub: string; none: string; head: [string, string, string, string] }
  gpu: { title: string; sub: string }
  cpu: { title: string }
  daily: { title: string; sub: string }
  upscaler: { title: string; sub: string }
  ram: { title: string; sub: string }
  crashes: { title: string; sub: string; total: string; perHour: string; free: string }
  ladder: { title: string; sub: string; steps: [string, string, string, string, string, string] }
  memory: { title: string; sub: string; vram: string; ram: string; vramOut: string; ramFull: string }
  picture: { title: string; sub: string; steps: [string, string, string, string, string] }
  features: { title: string; sub: string; head: [string, string, string, string]; items: [string, string, string, string, string, string, string, string, string, string, string] }
  latest: { title: string; head: [string, string, string, string, string, string] }
  vendors: { title: string; sub: string; gpuTitle: string; cpuTitle: string; drag: string; best: string; median: string; lead: string; caveat: string; ariaGpu: string; ariaCpu: string }
  engine: { filter: [string, string, string]; title: string; sub: string; empty: string; head: [string, string, string, string]; baseTitle: string; baseText: string; waiting: string; victory: string; porto: string }
  soon: { title: string; intro: string; items: string[]; steps: string[]; stepsTitle: string }
  tests: string
}

type ReportKey = 'title' | 'intro' | 'privacy' | 'pcTitle' | 'pcSub' | 'gpu' | 'pick' | 'other' | 'gpuOther' | 'cpu' | 'cpuHint' | 'ram' | 'os' | 'settingsTitle' | 'settingsSub' | 'upscaler' | 'none' | 'fg' | 'off' | 'on' | 'rt' | 'res' | 'logTitle' | 'logSub' | 'logGame' | 'logWhere' | 'logCsv' | 'logBad' | 'logWait' | 'low' | 'samples' | 'manualTitle' | 'manualHint' | 'avg' | 'min' | 'max' | 'minutes' | 'stepTitle' | 'stepSub' | 'crashes' | 'memTitle' | 'memSub' | 'vramUsed' | 'ramUsed' | 'vramOut' | 'ramFull' | 'picTitle' | 'picSub' | 'yes' | 'partly' | 'no' | 'extraTitle' | 'link' | 'linkHint' | 'linkBad' | 'notes' | 'nick' | 'nickHint' | 'agree' | 'sendTitle' | 'missing' | 'preview' | 'sendGithub' | 'download' | 'copy' | 'sentGithub' | 'sentDownload' | 'sentCopy' | 'after' | 'issueIntro' | 'engineTitle' | 'engineSub' | 'engineVictory' | 'enginePorto'
export type ReportText = Record<ReportKey, string> & { steps: string[]; picSteps: string[]; features: string[] }

export interface Content {
  report: ReportText
  bench: BenchText
  meta: {
    htmlTitle: string
    description: string
    updated: string
    lastMerge: string
    tabs: { simple: { label: string; hint: string }; advanced: { label: string; hint: string }; bench: { label: string; hint: string }; report: { label: string; hint: string } }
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
    gateStates: Record<string, string>
    note: string
  }
  effort: { title: string; intro: string; head: [string, string, string, string]; rows: [string, string, string, string][] }
  simple: {
    hero: { eyebrow: string; title: string; lead: string; ctaAdvanced: string; ctaDiscord: string; ctaYoutube: string }
    now: { title: string; intro: string; items: (Titled & { tag: string })[] }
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
    gates: { title: string; intro: string; head: [string, string, string, string]; items: { id: string; name: string; criterion: string; ifFails: string }[]; rule: string }
    path: { title: string; intro: string; chain: string[]; serial: Titled[] }
    tasks: { title: string; intro: string; all: string; empty: string }
    decisions: { title: string; intro: string; items: { id: string; title: string; proposed?: boolean }[]; living: string }
    contribute: { title: string; intro: string; steps: Titled[]; rules: string[] }
    risks: { title: string; items: Titled[] }
    doNot: { title: string; intro: string; items: string[] }
  }
}
