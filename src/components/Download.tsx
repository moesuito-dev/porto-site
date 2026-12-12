import type { Content } from '../content/types'
import { releasesPage, useRelease } from '../release'
import { Icon } from './ui'

/** The download buttons at the top of the page. They work as links to the releases page from the first paint. */
export function Download({ c }: { c: Content }) {
  const t = c.simple.download
  const release = useRelease()
  const portable = release ? release.portable : { url: releasesPage }
  return (
    <div className="enter enter-3 mt-6 flex w-full flex-col items-center" data-testid="download">
      <div className="flex flex-wrap justify-center gap-2.5">
        <a href={release?.installer.url ?? releasesPage} className="btn-primary px-6 text-base">
          <Icon name="download" className="size-5" /> {t.installer}
        </a>
        {portable && (
          <a href={portable.url} className="btn-glass">
            <Icon name="download" /> {t.portable}
          </a>
        )}
        <a href={releasesPage} target="_blank" rel="noopener noreferrer" className="btn-glass">
          <Icon name="doc" /> {t.github} <span aria-hidden className="text-muted">↗</span>
        </a>
      </div>
      {/* Two lines kept from the start: nothing moves when the version arrives. */}
      <p className="mt-3 min-h-10 max-w-xl text-xs leading-5 text-ink-2 text-pretty">
        {release && (
          <span className="num font-medium text-ink">
            Porto {release.version} · {release.installer.megabytes} MB ·{' '}
          </span>
        )}
        {t.needs}
      </p>
    </div>
  )
}
