import { formatDate, highlightsFor, links, nextAfter, spoken } from '../content'
import type { Content, Lang } from '../content/types'
import { half, highlightsOf } from '../notes'
import { releasesPage, useNewest, type Release } from '../release'
import { Lanes } from '../components/Lanes'
import { Icon, Inline, Outside, PageLink, Rows, Section } from '../components/ui'

export function Home({ c, lang, christmas }: { c: Content; lang: Lang; christmas: boolean }) {
  const h = c.home
  const release = useNewest()
  const next = nextAfter(release.version)
  return (
    <>
      <Hero c={c} lang={lang} release={release} christmas={christmas} />
      <News c={c} lang={lang} release={release} />

      <Section title={h.native.title} intro={h.native.text} band>
        <Lanes c={c} />
        <PageLink to="native" className="btn-glass mt-10">{h.native.more} <Icon name="arrow" /></PageLink>
      </Section>

      {next && (
        <Section title={`${h.next.title} ${next.version}`} intro={h.next.intro}>
          <Rows items={next[lang]} />
        </Section>
      )}

      <Section title={h.pc.title} band>
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <dl className="self-start border-t border-line">
            {h.pc.rows.map(([what, need]) => (
              <div key={what} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">{what}</dt>
                <dd className="leading-relaxed text-ink">{need}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="text-xl font-semibold text-ink">{h.pc.before.title}</h3>
            <ul className="mt-4 space-y-4 leading-relaxed text-ink-2">
              {h.pc.before.items.map((it) => <li key={it}><Inline text={it} /></li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section title={h.talk.title} intro={h.talk.text}>
        <div className="flex flex-wrap gap-3">
          <Outside href={links.discord} className="btn-primary">{c.meta.discord}</Outside>
          <Outside href={links.youtube} className="btn-glass">{c.meta.youtube}</Outside>
        </div>
      </Section>
    </>
  )
}

function Hero({ c, lang, release, christmas }: { c: Content; lang: Lang; release: Release; christmas: boolean }) {
  const h = c.home
  return (
    <section className="wrap grid items-center gap-10 pt-20 pb-14 lg:min-h-[calc(max(100svh,44rem)-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12 lg:pt-12">
      <div>
        <h1 className="enter text-[36px] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance text-white sm:text-[52px] xl:text-[56px]">
          {h.title[0]} <span className="text-sunset">{h.title[1]}</span>
        </h1>
        <p className="enter enter-2 mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink text-pretty">{h.lead}</p>
        <div className="enter enter-3 mt-7" data-testid="download">
          <div className="flex flex-wrap gap-3">
            <a href={release.installer?.url ?? releasesPage} className="btn-primary px-6 text-base max-sm:w-full"><Icon name="download" className="size-5" /> {h.download} {spoken(release.version)}</a>
            {release.portable && <a href={release.portable.url} className="btn-glass max-sm:w-full">{h.portable}</a>}
          </div>
          <p className="num mt-4 text-[15px] text-ink-2">
            {release.installer && `${release.installer.megabytes} MB · `}{h.system} · {formatDate(release.date, lang)}
          </p>
        </div>
      </div>
      <div className="enter enter-3 relative">
        {christmas && <SnowOnWindow />}
        <img src={`${import.meta.env.BASE_URL}launcher/display-${lang}.webp`} alt={h.windowAlt} width={1320} height={526} className="launcher h-auto w-full" />
      </div>
    </section>
  )
}

/** A thin drift of snow along the top edge of the launcher's window. */
function SnowOnWindow() {
  return (
    <svg aria-hidden viewBox="0 0 600 22" preserveAspectRatio="none" className="absolute inset-x-3 -top-2.5 h-4 w-[calc(100%-1.5rem)] sm:h-5">
      <path fill="#f1e9ff" d="M0 16C10 8 30 7 52 9c26 2 40-5 70-5 34 0 44 6 78 5 30-1 42-7 80-6 36 1 50 6 84 5 32-1 46-6 82-5 34 1 48 7 80 6 28-1 50-3 74 7-12 5-20 2-30 1-16-2-22 5-36 4-18-1-22-6-44-5-24 1-30 5-56 4-22-1-34-5-60-4-28 1-38 6-66 5-24-1-32-6-58-5-26 1-34 5-60 4-20-1-30-4-50-3-22 1-30 5-50 4-18-1-34-3-90-5z" />
    </svg>
  )
}

/** The newest version's highlights: the ones written for it, or the first points of its notes. */
function News({ c, lang, release }: { c: Content; lang: Lang; release: Release }) {
  const h = c.home
  const items = highlightsFor(release.version, lang) ?? highlightsOf(half(release.body, lang).text)
  return (
    <Section title={`${h.news.title} ${spoken(release.version)}`}>
      <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" data-testid="highlights">
        {items.map((it) => (
          <li key={it.title}>
            <h3 className="text-[19px] leading-snug font-semibold text-balance text-ink">{it.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2 text-pretty">{it.text}</p>
          </li>
        ))}
      </ul>
      <PageLink to="changelog" className="btn-glass mt-10">{h.news.all} <Icon name="arrow" /></PageLink>
    </Section>
  )
}
