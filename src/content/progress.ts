// How many tasks of the project are done, from the counts scripts/sync.mjs writes into data.json.
import { trackCounts } from './data.json'

const counts = Object.values(trackCounts as Record<string, Record<string, number>>)
export const tasksDone = counts.reduce((sum, track) => sum + (track.done ?? 0), 0)
export const tasksInAll = counts.reduce((sum, track) => sum + Object.values(track).reduce((a, b) => a + b, 0), 0)
