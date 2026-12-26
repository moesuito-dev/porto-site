import type { Content, Lang } from '../content/types'
import { links } from '../content'
import { ranking, type RankingRow } from '../content/ranking'
import { Icon, Inline, Outside, PageHead, Rows, Section } from '../components/ui'

function formatPoints(n: number, lang: Lang) {
  return n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-GB', { maximumFractionDigits: 1 })
}
function formatDateTime(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))
}
const podium = ['text-[#ffd166]', 'text-[#05d9e8]', 'text-[#ff8c42]']

function Grades({ row, c, lang }: { row: RankingRow; c: Content; lang: Lang }) {
  const r = c.ranking
  const th = 'py-2 pl-2 text-right font-medium'
  const td = 'num py-1.5 pl-2 text-right'
  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="text-[13px] text-muted">
          <th scope="col" className="py-2 font-medium">{r.head.pr}</th>
          <th scope="col" className={th}>{r.detail.size}</th>
          <th scope="col" className={th}>{r.detail.difficulty}</th>
          <th scope="col" className={th}>{r.detail.evidence}</th>
          <th scope="col" className={th}>{r.detail.total}</th>
        </tr>
      </thead>
      <tbody>
        {row.list.map((pr) => (
          <tr key={`${pr.repo}#${pr.number}`} className="border-t border-line-soft text-ink-2">
            <th scope="row" className="break-words py-1.5 font-normal">{r.repos[pr.repo]} #{pr.number}</th>
            <td className={td}>{formatPoints(pr.size, lang)}</td>
            {pr.difficulty === null ? (
              <td colSpan={2} className="py-1.5 pl-2 text-right italic text-muted">{r.detail.pending}</td>
            ) : (
              <>
                <td className={td}>{formatPoints(pr.difficulty, lang)}</td>
                <td className={td}>{formatPoints(pr.evidence ?? 0, lang)}</td>
              </>
            )}
            <td className={`${td} font-semibold text-ink`}>{formatPoints(pr.total, lang)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Contributors({ c, lang }: { c: Content; lang: Lang }) {
  const r = c.ranking
  return (
    <>
      <PageHead title={r.title} lead={r.lead} />

      <Section title={r.list} intro={r.intro}>
        {!ranking || ranking.rows.length === 0 ? (
          <p className="text-muted">{r.empty}</p>
        ) : (
          <>
            <ol className="border-t border-line">
              {ranking.rows.map((row) => <Person key={row.login} row={row} c={c} lang={lang} />)}
            </ol>
            <p className="mt-4 text-sm text-muted">{r.generated} <time dateTime={ranking.generatedAt}>{formatDateTime(ranking.generatedAt, lang)}</time></p>
          </>
        )}
      </Section>

      <Section id="help" title={r.help.title} intro={r.help.intro} band>
        <Rows items={r.help.items} />
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Outside href={links.discord} className="btn-primary">{c.meta.discord}</Outside>
          <p className="max-w-[55ch] leading-relaxed text-ink-2">{r.help.cta}</p>
        </div>
      </Section>

      <Section title={r.prizes.title} intro={r.prizes.intro}>
        <dl className="max-w-2xl border-t border-line">
          {r.prizes.places.map(([place, prize]) => (
            <div key={place} className="flex items-baseline justify-between gap-6 border-b border-line py-3">
              <dt className="font-medium text-ink">{place}</dt>
              <dd className="num text-right text-ink-2">{prize}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={r.rules} band>
        <ul className="max-w-[75ch] list-disc space-y-3 pl-5 leading-relaxed text-ink-2 marker:text-accent">
          {r.rule.map((line) => <li key={line}><Inline text={line} /></li>)}
        </ul>
        <h3 className="mt-14 text-xl font-semibold text-ink">{r.scale.title}</h3>
        <p className="mt-2 max-w-[65ch] leading-relaxed text-ink-2">{r.scale.intro}</p>
        <div className="mt-6 grid gap-x-12 gap-y-10 md:grid-cols-3">
          {r.scale.groups.map((g) => (
            <div key={g.name} className="border-t-2 border-accent/60 pt-4">
              <h4 className="font-semibold text-ink">{g.name}</h4>
              <dl className="mt-3 space-y-2.5 text-[15px] leading-relaxed">
                {g.levels.map(([grade, text]) => (
                  <div key={grade} className="flex gap-3">
                    <dt className="num w-6 shrink-0 text-right font-semibold text-accent-strong">{grade}</dt>
                    <dd className="text-ink-2">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}

function Person({ row, c, lang }: { row: RankingRow; c: Content; lang: Lang }) {
  const r = c.ranking
  return (
    <li className="border-b border-line">
      <details className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-2 [&::-webkit-details-marker]:hidden">
          <span className={`num w-7 shrink-0 text-lg font-semibold ${podium[row.rank - 1] ?? 'text-muted'}`}>{row.rank}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-ink">{row.login}</span>
            <span className="block text-sm text-muted">{row.prs} {row.prs === 1 ? r.head.pr : r.head.prs} · {row.reviews} {row.reviews === 1 ? r.head.review : r.head.reviews}</span>
          </span>
          <span className="shrink-0 text-right">
            <span className="num text-lg font-semibold text-ink">{formatPoints(row.points, lang)}</span> <span className="text-sm text-muted">{r.head.points}</span>
          </span>
          <Icon name="plus" className="size-5 text-accent transition-transform group-open:rotate-45" />
          <span className="sr-only">{r.detail.hint}</span>
        </summary>
        <div className="pb-5 sm:pl-11">
          {row.list.length > 0 && <Grades row={row} c={c} lang={lang} />}
          <p className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-muted">
            <span>{r.detail.reviewPoints}: <span className="num text-ink-2">{formatPoints(row.reviewPoints, lang)}</span></span>
            <Outside href={`https://github.com/${row.login}`} className="link inline-flex min-h-11 items-center">{r.detail.profile}</Outside>
          </p>
        </div>
      </details>
    </li>
  )
}
