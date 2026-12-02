import data from './data.json'
import { en } from './en'
import { pt } from './pt'
import type { Content, Lang, TaskState, Track } from './types'

export const content: Record<Lang, Content> = { pt, en }

export const links = {
  discord: 'https://discord.gg/moesuito',
  youtube: 'https://youtube.com/@moesuito',
  prd: 'https://moesuito-dev.github.io/victory-native-prd/',
}

export interface Task {
  id: string
  title: string
  track: Track
  stage: number
  state: TaskState
  blockedBy: string[]
  gates: string[]
  feeds: string[]
}
export interface Gate {
  id: string
  name: string
  state: string
}

export const tasks = data.tasks as Task[]
export const gates = data.gates as Gate[]
export const syncedAt = data.syncedAt

export interface LastMerge {
  at: string
  repo: string
  number: number
  title: string
  url: string
}
export const lastMerge = (data.lastMerge ?? null) as LastMerge | null

export const stateOrder: TaskState[] = ['done', 'in-progress', 'free', 'blocked', 'needs-maintainer', 'open']
export const trackOrder: Track[] = ['bench', 'study', 'poc', 'core']

export function countBy(list: Task[]) {
  const n = Object.fromEntries(stateOrder.map((s) => [s, 0])) as Record<TaskState, number>
  for (const t of list) n[t.state]++
  return n
}

// Contributor ranking, computed by scripts/sync.mjs (scripts/ranking.mjs). Only public logins and avatar URLs.
export interface RankingRow {
  rank: number
  login: string
  avatar: string
  points: number
  prs: number
  reviews: number
  firstMerge: string | null
}
export interface Ranking {
  generatedAt: string
  repos: string[]
  rows: RankingRow[]
}
export const ranking = ((data as { ranking?: Ranking }).ranking ?? null) as Ranking | null
