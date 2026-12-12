// The newest Porto release, read from the public releases repository when the page opens, so that a new
// release needs no change here. Until it arrives, or if GitHub does not answer, the links go to the releases page.
import { useEffect, useState } from 'react'

const REPO = 'moesuito-dev/porto-releases'
export const releasesPage = `https://github.com/${REPO}/releases`
const FILES = `https://github.com/${REPO}/releases/download/`

interface Asset {
  name: string
  size: number
  browser_download_url: string
}
interface ApiRelease {
  tag_name: string
  draft: boolean
  prerelease: boolean
  assets: Asset[]
}
export interface Download {
  url: string
  megabytes: number
}
export interface Release {
  version: string
  beta: boolean
  installer: Download
  portable: Download | null
}

/** `v0.2.0-beta.1` -> its numbers, and whether it is a finished version. Anything else is ignored. */
function parse(tag: string) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(tag)
  return m && { numbers: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ?? '' }
}

/** Newer first, by the version's number and never by its date. */
function compare(a: string, b: string): number {
  const [x, y] = [parse(a), parse(b)]
  if (!x || !y) return x ? -1 : y ? 1 : 0
  for (let i = 0; i < 3; i++) if (x.numbers[i] !== y.numbers[i]) return y.numbers[i] - x.numbers[i]
  if (!x.pre || !y.pre) return x.pre ? 1 : y.pre ? -1 : 0
  return y.pre.localeCompare(x.pre, 'en', { numeric: true })
}

/** The newest finished release; while there is none, the newest beta. */
export function pick(list: ApiRelease[]): Release | null {
  const file = (release: ApiRelease, name: RegExp): Download | null => {
    const asset = release.assets.find((a) => name.test(a.name) && a.browser_download_url.startsWith(FILES))
    return asset ? { url: asset.browser_download_url, megabytes: Math.round(asset.size / 1_000_000) } : null
  }
  const usable = list
    .filter((r) => !r.draft && parse(r.tag_name))
    .map((r) => ({ tag: r.tag_name, beta: r.prerelease, installer: file(r, /^Porto-Setup-.+\.exe$/), portable: file(r, /^Porto-Portable-.+\.zip$/) }))
    .filter((r) => r.installer)
    .sort((a, b) => Number(a.beta) - Number(b.beta) || compare(a.tag, b.tag))
  const best = usable[0]
  return best ? { version: best.tag.replace(/^v/, ''), beta: best.beta, installer: best.installer!, portable: best.portable } : null
}

let pending: Promise<Release | null> | undefined
const load = () =>
  (pending ??= fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? (r.json() as Promise<ApiRelease[]>) : []))
    .then(pick)
    .catch(() => null))

export function useRelease(): Release | null {
  const [release, setRelease] = useState<Release | null>(null)
  useEffect(() => {
    let here = true
    void load().then((r) => {
      if (here) setRelease(r)
    })
    return () => {
      here = false
    }
  }, [])
  return release
}
