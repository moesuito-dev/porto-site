// Porto's releases, read from the public releases repository when the page opens, so that a new version needs no
// change here. Until GitHub answers, and when it does not, the snapshot in src/content/releases stands in
// (`npm run releases` writes it; the publishing workflow runs that before every build).
import { useEffect, useState } from 'react'
import newestSnapshot from './content/releases/newest.json'
import { REPO, pick, read, type ApiRelease, type Release } from './release-list'

export * from './release-list'

let pending: Promise<Release[]> | undefined
/** What GitHub says now; empty when it does not answer. Asked once a visit. */
const live = () =>
  (pending ??= fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? (r.json() as Promise<ApiRelease[]>) : []))
    .then(read)
    .catch(() => []))

function useLive<T>(first: T, take: (list: Release[]) => T | null): T {
  const [value, setValue] = useState(first)
  useEffect(() => {
    let here = true
    void live().then((list) => {
      const next = list.length > 0 ? take(list) : null
      if (here && next) setValue(next)
    })
    return () => {
      here = false
    }
  }, [take])
  return value
}

export const useNewest = (): Release => useLive(newestSnapshot as Release, pick)
const all = (list: Release[]) => list
export const useReleases = (snapshot: Release[]): Release[] => useLive(snapshot, all)
