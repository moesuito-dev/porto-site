// What a list of GitHub releases means for the site. No React and no imports: the scripts use it too.
export const REPO = 'moesuito-dev/porto-releases'
export const releasesPage = `https://github.com/${REPO}/releases`
const FILES = `${releasesPage}/download/`

export interface ApiRelease {
  tag_name: string
  draft: boolean
  prerelease: boolean
  published_at: string | null
  body: string | null
  assets: { name: string; size: number; browser_download_url: string }[]
}
export interface Download {
  url: string
  megabytes: number
}
export interface Release {
  /** `0.1.10-beta` */
  version: string
  beta: boolean
  date: string
  installer: Download | null
  portable: Download | null
  body: string
}

/** `v0.2.0-beta.1` -> its numbers, and what follows them. Anything else is ignored. */
function parse(version: string) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(version)
  return m && { numbers: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ?? '' }
}

/** Newer first, by the version's number and never by its date. */
export function compare(a: string, b: string): number {
  const [x, y] = [parse(a), parse(b)]
  if (!x || !y) return x ? -1 : y ? 1 : 0
  for (let i = 0; i < 3; i++) if (x.numbers[i] !== y.numbers[i]) return y.numbers[i] - x.numbers[i]
  if (!x.pre || !y.pre) return x.pre ? 1 : y.pre ? -1 : 0
  return y.pre.localeCompare(x.pre, 'en', { numeric: true })
}

/** GitHub's answer as the versions of the site, newest first. */
export function read(list: ApiRelease[]): Release[] {
  const file = (release: ApiRelease, name: RegExp): Download | null => {
    const asset = release.assets.find((a) => name.test(a.name) && a.browser_download_url.startsWith(FILES))
    return asset ? { url: asset.browser_download_url, megabytes: Math.round(asset.size / 1_000_000) } : null
  }
  return list
    .filter((r) => !r.draft && parse(r.tag_name))
    .map((r) => ({
      version: r.tag_name.replace(/^v/, ''),
      beta: r.prerelease,
      date: r.published_at ?? '',
      installer: file(r, /^Porto-Setup-.+\.exe$/),
      portable: file(r, /^Porto-Portable-.+\.zip$/),
      body: r.body ?? '',
    }))
    .sort((a, b) => compare(a.version, b.version))
}

/** The one to download: the newest finished version; while there is none, the newest beta. */
export function pick(list: Release[]): Release | null {
  const ready = list.filter((r) => r.installer)
  return ready.find((r) => !r.beta) ?? ready[0] ?? null
}
