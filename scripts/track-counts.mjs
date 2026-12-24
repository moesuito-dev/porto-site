// The progress numbers of the site and of the live: the porto issues of each track, counted by state.
// Pure: no file system or network access, so it can be unit-tested with plain objects.
import { TRACKS } from './validate-data.mjs'

/** Parent issues: split into sub-tasks and never claimed. The parent task files add theirs. The task board uses the same list. */
export const PARENTS = [28, 41, 72, 168, 1038]

/**
 * Every issue with a `track:` label counts once, when it is open or closed as completed.
 * Parents are left out: nobody claims them, their sub-tasks are the work.
 *
 * @param {Iterable<any>} issues issues from the GitHub REST API
 * @param {Set<number>} parents issue numbers of the parent task files
 * @param {(issue: any) => string} stateOf the state of an issue ("done" when it is closed)
 */
export function trackCounts(issues, parents, stateOf) {
  const counts = Object.fromEntries(TRACKS.map((t) => [t, { done: 0 }]))
  for (const issue of issues) {
    if (issue.pull_request || parents.has(issue.number) || PARENTS.includes(issue.number)) continue
    if (issue.state === 'closed' && issue.state_reason !== 'completed') continue
    const label = issue.labels.find((l) => l.name.startsWith('track:'))
    const track = counts[label?.name.slice('track:'.length)]
    if (!track) continue
    const state = stateOf(issue)
    track[state] = (track[state] ?? 0) + 1
  }
  return counts
}
