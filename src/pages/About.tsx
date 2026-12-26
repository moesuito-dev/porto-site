import { tasksDone, tasksInAll } from '../content/progress'
import type { Content } from '../content/types'
import { Icon, OnPage, PageHead, PageLink, Rows, Section } from '../components/ui'

export default function About({ c }: { c: Content }) {
  const a = c.about
  return (
    <>
      <PageHead title={a.title} lead={a.lead}>
        <OnPage label={a.onPage} parts={[['how', a.how.title], ['goals', a.want.title], ['technical', a.technical.title], ['questions', a.faq.title]]} />
      </PageHead>

      <Section id="how" title={a.how.title}>
        <Steps items={a.how.steps} columns="md:grid-cols-3" />
      </Section>

      <Section id="goals" title={a.want.title} intro={a.want.intro} band>
        <Rows items={a.want.items} />
      </Section>

      <Section title={a.isNot.title}>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ul className="space-y-4 text-[17px] leading-relaxed text-ink-2">
            {a.isNot.items.map((it) => <li key={it} className="flex gap-3"><Icon name="close" className="mt-1.5 size-4 text-accent" />{it}</li>)}
          </ul>
          <div className="card self-start">
            <h3 className="text-lg font-semibold text-ink">{a.credits.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{a.credits.text}</p>
          </div>
        </div>
      </Section>

      <Section id="technical" title={a.technical.title} intro={a.technical.intro} band>
        <table className="w-full text-left max-md:block">
          <thead className="max-md:sr-only">
            <tr className="text-[15px] text-muted">{a.technical.head.map((h) => <th key={h} scope="col" className="pr-8 pb-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="max-md:block">
            {a.technical.layers.map(([name, does, today]) => (
              <tr key={name} className="border-t border-line align-top leading-relaxed max-md:block max-md:py-5">
                <th scope="row" className="w-40 py-5 pr-8 text-[17px] font-semibold text-ink max-md:block max-md:w-auto max-md:py-0">{name}</th>
                <td className="py-5 pr-8 text-ink-2 max-md:block max-md:py-1">{does}</td>
                <td className="py-5 text-ink max-md:block max-md:py-1">{today}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <PageLink to="native" className="btn-glass mt-8">{c.home.native.more} <Icon name="arrow" /></PageLink>
        <div className="mt-14"><Rows items={a.technical.points} /></div>
      </Section>

      <Section title={a.path.title} intro={a.path.intro}>
        <Steps items={a.path.steps} columns="sm:grid-cols-2 lg:grid-cols-4" />
        <p className="mt-10 text-ink-2"><strong className="num">{tasksDone}</strong> {a.path.tasks} <strong className="num">{tasksInAll}</strong>. {a.path.tasksNote}</p>
      </Section>

      <Section id="questions" title={a.faq.title} band>
        <div className="max-w-3xl border-t border-line">
          {a.faq.items.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {f.q}<Icon name="plus" className="size-5 text-accent transition-transform group-open:rotate-45" />
              </summary>
              <p className="pb-5 leading-relaxed text-ink-2 text-pretty">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  )
}

/** Things that happen one after the other. */
function Steps({ items, columns }: { items: { title: string; text: string }[]; columns: string }) {
  return (
    <ol className={`grid gap-x-10 gap-y-8 ${columns}`}>
      {items.map((s, i) => (
        <li key={s.title} className="border-t-2 border-accent/60 pt-4">
          <h3 className="text-[19px] leading-snug font-semibold text-ink"><span className="num text-accent-strong">{i + 1}.</span> {s.title}</h3>
          <p className="mt-2 leading-relaxed text-ink-2 text-pretty">{s.text}</p>
        </li>
      ))}
    </ol>
  )
}
