import type { Content, Lang } from '../content/types'
import { ranking } from '../content'
import { Card, Inline } from './ui'

function formatPoints(n: number, lang: Lang) {
  return n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-GB', { maximumFractionDigits: 1 })
}
function formatDateTime(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))
}
const podium = ['text-amber-300', 'text-slate-300', 'text-orange-400']

export function Ranking({ c, lang }: { c: Content; lang: Lang }) {
  const r = c.ranking
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="wrap relative py-14 sm:py-20">
          <p className="enter mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">{r.eyebrow}</p>
          <h1 className="enter enter-2 max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{r.title}</h1>
          <p className="enter enter-3 mt-6 max-w-3xl text-lg leading-relaxed text-ink-2"><Inline text={r.intro} /></p>
          <ul className="enter enter-3 mt-6 max-w-3xl space-y-2 text-sm leading-relaxed text-muted">
            {r.rule.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                <span><Inline text={line} /></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line-soft py-12 sm:py-16" aria-label={r.title}>
        <div className="wrap">
        {!ranking || ranking.rows.length === 0 ? (
          <p className="text-muted">{r.empty}</p>
        ) : (
          <>
            <Card className="overflow-x-auto p-0 sm:p-0">
              <table className="w-full min-w-[22rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="w-14 px-5 py-3 font-medium">{r.head.rank}</th>
                    <th scope="col" className="px-2 py-3 font-medium">{r.head.person}</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">{r.head.points}</th>
                  </tr>
                </thead>
                <tbody>
                  {ranking.rows.map((row) => (
                    <tr key={row.login} className="border-b border-line-soft last:border-0">
                      <td className={`num px-5 py-3 font-semibold ${podium[row.rank - 1] ?? 'text-muted'}`}>{row.rank}</td>
                      <td className="px-2 py-3">
                        <a
                          href={`https://github.com/${row.login}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 font-medium text-ink transition hover:text-accent"
                        >
                          <img src={row.avatar} alt="" width={32} height={32} loading="lazy" className="size-8 shrink-0 rounded-full border border-line bg-panel-2" />
                          <span className="truncate">@{row.login}</span>
                        </a>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="num block text-base font-semibold text-ink">{formatPoints(row.points, lang)}</span>
                        <span className="num block text-xs text-muted">
                          {row.prs} {r.head.prs} · {row.reviews} {row.reviews === 1 ? r.head.review : r.head.reviews}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <p className="mt-4 text-xs text-muted">
              {r.generated} <time dateTime={ranking.generatedAt}>{formatDateTime(ranking.generatedAt, lang)}</time>
            </p>
          </>
        )}
        </div>
      </section>
    </>
  )
}
