import type { Content, Lang } from '../content/types'
import { ranking, type RankingRow } from '../content'
import { Card, Inline } from './ui'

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
    <table className="w-full text-left text-xs sm:text-sm">
      <thead>
        <tr className="text-[11px] text-muted sm:text-xs">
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
            <th scope="row" className="break-words py-1.5 font-normal">{pr.repo}#{pr.number}</th>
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
            <Card className="p-0 sm:p-0">
              <ol>
                {ranking.rows.map((row) => (
                  <li key={row.login} className="border-b border-line-soft last:border-0">
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 transition hover:bg-panel-2 sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className={`num w-7 shrink-0 font-semibold ${podium[row.rank - 1] ?? 'text-muted'}`}>{row.rank}</span>
                        <img src={row.avatar} alt="" width={32} height={32} loading="lazy" className="size-8 shrink-0 rounded-full border border-line bg-panel-2" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-ink">@{row.login}</span>
                          <span className="block text-xs text-muted">
                            {row.prs} {row.prs === 1 ? r.head.pr : r.head.prs} · {row.reviews} {row.reviews === 1 ? r.head.review : r.head.reviews}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="num block text-base font-semibold text-ink">{formatPoints(row.points, lang)}</span>
                          <span className="block text-xs text-muted">{r.head.points}</span>
                        </span>
                        <span className="shrink-0 text-muted transition group-open:rotate-90" aria-hidden>›</span>
                        <span className="sr-only">{r.detail.hint}</span>
                      </summary>
                      <div className="border-t border-line-soft px-4 py-4 sm:px-5">
                        {row.list.length > 0 && <Grades row={row} c={c} lang={lang} />}
                        <p className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-xs text-muted">
                          <span>{r.detail.reviewPoints}: <span className="num text-ink-2">{formatPoints(row.reviewPoints, lang)}</span></span>
                          <a href={`https://github.com/${row.login}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{r.detail.profile}</a>
                        </p>
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
            </Card>
            <p className="mt-4 text-xs text-muted">
              {r.generated} <time dateTime={ranking.generatedAt}>{formatDateTime(ranking.generatedAt, lang)}</time>
            </p>
          </>
        )}
        </div>
      </section>

      <section className="border-t border-line-soft py-12 sm:py-16" aria-labelledby="ranking-prizes">
        <div className="wrap">
          <h2 id="ranking-prizes" className="text-2xl font-semibold tracking-tight text-ink">{r.prizes.title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{r.prizes.intro}</p>
          <Card className="mt-8 p-0 sm:p-0">
            <ol>
              {r.prizes.places.map(([place, prize]) => (
                <li key={place} className="flex items-baseline justify-between gap-4 border-b border-line-soft px-4 py-3 last:border-0 sm:px-5">
                  <span className="font-medium text-ink">{place}</span>
                  <span className="text-right text-ink-2">{prize}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>

      <section className="border-t border-line-soft py-12 sm:py-16" aria-labelledby="ranking-scale">
        <div className="wrap">
          <h2 id="ranking-scale" className="text-2xl font-semibold tracking-tight text-ink">{r.scale.title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{r.scale.intro}</p>
          <div className="mt-8 grid items-start gap-5 md:grid-cols-3">
            {r.scale.groups.map((g) => (
              <Card key={g.name}>
                <h3 className="font-medium text-ink">{g.name}</h3>
                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  {g.levels.map(([grade, text]) => (
                    <div key={grade} className="flex gap-3">
                      <dt className="num w-6 shrink-0 text-right font-semibold text-accent">{grade}</dt>
                      <dd className="text-ink-2">{text}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
