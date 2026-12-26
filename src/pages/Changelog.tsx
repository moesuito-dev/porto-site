import { useState } from 'react'
import { formatDate, spoken } from '../content'
import snapshot from '../content/releases/all.json'
import type { Content, Lang } from '../content/types'
import { blocks, half, type Block } from '../notes'
import { releasesPage, useReleases, type Release } from '../release'
import { Icon, Inline, Outside, PageHead } from '../components/ui'

export default function Changelog({ c, lang }: { c: Content; lang: Lang }) {
  const t = c.changelog
  const releases = useReleases(snapshot as Release[])
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      <div className="wrap grid gap-x-16 pb-16 lg:grid-cols-[10rem_minmax(0,1fr)]">
        <nav aria-label={t.versions} className="mb-6 lg:mb-0">
          <ul className="num flex flex-wrap gap-x-5 lg:sticky lg:top-24 lg:block">
            {releases.map((r) => (
              <li key={r.version}><a href={`#v${r.version}`} className="link inline-flex min-h-11 items-center lg:min-h-9">{spoken(r.version)}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          {releases.map((r, i) => <Version key={r.version} release={r} c={c} lang={lang} newest={i === 0} />)}
        </div>
      </div>
    </>
  )
}

function Version({ release, c, lang, newest }: { release: Release; c: Content; lang: Lang; newest: boolean }) {
  const t = c.changelog
  const id = `v${release.version}`
  const [open] = useState(() => newest || window.location.hash === `#${id}`)
  const notes = half(release.body, lang)
  const all = blocks(notes.text)
  // The first paragraph sums the version up: it is always in view.
  const summary = all[0]?.kind === 'text' ? all[0].text : null
  const rest = summary ? all.slice(1) : all
  const foreign = notes.lang === lang ? undefined : notes.lang
  return (
    <article id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-10 first:pt-8">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <h2 id={`${id}-title`} className="num text-[26px] font-bold tracking-[-0.02em] text-ink sm:text-[32px]">Porto {spoken(release.version)}</h2>
        <time dateTime={release.date} className="num text-muted">{formatDate(release.date, lang)}</time>
      </div>
      {foreign && <p className="mt-2 text-[15px] text-muted">{t.onlyEnglish}</p>}
      {summary && <p lang={foreign} className="mt-4 max-w-[65ch] text-[17px] leading-relaxed text-ink text-pretty"><Inline text={summary} /></p>}
      {rest.length > 0 && (
        <details open={open} className="group mt-5">
          <summary className="link inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden">
            <Icon name="plus" className="size-4 group-open:hidden" /><Icon name="minus" className="hidden size-4 group-open:block" /> {t.notes}
          </summary>
          <div lang={foreign} className="mt-3 max-w-[72ch] space-y-4 leading-relaxed text-ink-2">
            {rest.map((b, i) => <Part key={i} block={b} />)}
          </div>
        </details>
      )}
      <p className="mt-5 flex flex-wrap gap-x-6 text-[15px]">
        {release.installer && <a href={release.installer.url} className="link inline-flex min-h-11 items-center sm:min-h-8">{t.installer} ({release.installer.megabytes} MB)</a>}
        {release.portable && <a href={release.portable.url} className="link inline-flex min-h-11 items-center sm:min-h-8">{t.portable} ({release.portable.megabytes} MB)</a>}
        <Outside href={`${releasesPage}/tag/v${release.version}`} className="link inline-flex min-h-11 items-center sm:min-h-8">{t.files}</Outside>
      </p>
    </article>
  )
}

function Part({ block }: { block: Block }) {
  if (block.kind === 'list') {
    return <ul className="list-disc space-y-2.5 pl-5 marker:text-accent">{block.items.map((it) => <li key={it}><Inline text={it} /></li>)}</ul>
  }
  if (block.kind === 'title') return <h3 className="pt-3 text-lg font-semibold text-ink">{block.text}</h3>
  return <p><Inline text={block.text} /></p>
}
