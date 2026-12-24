// Named imports: the bundler then leaves the ranking out of the entry chunk (see ./ranking.ts).
import { gates as rawGates, lastMerge as rawLastMerge, syncedAt, tasks as rawTasks, trackCounts as rawTrackCounts } from './data.json'
import type { GateState, TaskState, Track } from './types'
export type { GateState }

// English ships with the entry chunk; Portuguese is a lazy chunk loaded on demand
// (`import('./pt')` in App), so an English visit never downloads the PT corpus.
export { en } from './en'

export const links = {
  discord: 'https://discord.gg/moesuito',
  youtube: 'https://youtube.com/@moesuito',
  prd: 'https://moesuito-dev.github.io/victory-native-prd/',
}

export interface Task {
  id: string
  track: Track
  stage: number
  state: TaskState
  blockedBy: string[]
  gates: string[]
  feeds: string[]
}
export interface Gate {
  id: string
  state: GateState
}

export const tasks = rawTasks as Task[]
export const gates = rawGates as Gate[]
export { syncedAt }

export interface LastMerge {
  at: string
  repo: string
  number: number
}
export const lastMerge = (rawLastMerge ?? null) as LastMerge | null

export const stateOrder: TaskState[] = ['done', 'in-progress', 'free', 'blocked', 'needs-maintainer', 'open']
export const trackOrder: Track[] = ['bench', 'study', 'poc', 'core']

export function countBy(list: Task[]) {
  const n = Object.fromEntries(stateOrder.map((s) => [s, 0])) as Record<TaskState, number>
  for (const t of list) {
    // Data is validated at sync time; ignore unknown states at runtime instead of creating NaN.
    if (Object.hasOwn(n, t.state)) n[t.state]++
  }
  return n
}

const storedCounts = rawTrackCounts as Record<Track, Partial<Record<TaskState, number>>> | undefined
/** The progress card's numbers: the issues of each track, by state (scripts/track-counts.mjs). Older data: the task files. */
export const trackCounts = Object.fromEntries(
  trackOrder.map((t) => [t, { ...countBy([]), ...(storedCounts?.[t] ?? countBy(tasks.filter((x) => x.track === t))) }]),
) as Record<Track, Record<TaskState, number>>
export const sum = (n: Record<TaskState, number>) => stateOrder.reduce((total, s) => total + n[s], 0)
