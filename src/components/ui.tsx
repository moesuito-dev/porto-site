import { Fragment, type ComponentProps, type ReactNode } from 'react'
import type { Content, Evidence, TaskState } from '../content/types'
import { countBy, gates, stateOrder, tasks, trackOrder } from '../content'

/** Renders **bold** and `code` inside content strings. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Inline text={p.slice(2, -2)} /></strong>
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

const evidenceCls: Record<Evidence, { cls: string; dot: string }> = {
  measured: { cls: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200', dot: 'bg-emerald-300' },
  estimate: { cls: 'border-dashed border-amber-300/50 bg-amber-300/5 text-amber-200', dot: 'bg-transparent ring-1 ring-amber-300' },
  target: { cls: 'border-sky-400/35 bg-sky-400/10 text-sky-200', dot: 'bg-sky-300' },
}
export function EvidenceBadge({ kind, label }: { kind: Evidence; label: string }) {
  const s = evidenceCls[kind]
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${s.cls}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} aria-hidden />
      {label}
    </span>
  )
}

export const stateColor: Record<TaskState, string> = {
  done: '#a78bfa',
  'in-progress': '#facc15',
  free: '#34d399',
  blocked: '#64748b',
  'needs-maintainer': '#fb923c',
  open: '#94a3b8',
}
export function StateBadge({ state, label }: { state: TaskState; label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-medium text-ink-2">
      <span className={`size-1.5 rounded-full ${state === 'in-progress' ? 'animate-pulse' : ''}`} style={{ background: stateColor[state] }} aria-hidden />
      {label}
    </span>
  )
}

/** Gate pill colours, shared by the progress card and the gates table. */
export const gateStyle: Record<string, { background: string; color: string }> = {
  green: { background: '#34d399', color: '#0a0c10' },
  red: { background: '#f87171', color: '#0a0c10' },
  'at risk': { background: '#fb923c', color: '#0a0c10' },
  'in progress': { background: '#facc15', color: '#0a0c10' },
  // #c3cad5 on #475569 = 4.59:1, the bright states keep the near-black void text.
  'not started': { background: '#475569', color: '#c3cad5' },
}
export const gateFallback = gateStyle['not started']

export function Section({ id, eyebrow, title, intro, children }: { id?: string; eyebrow?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line-soft py-16 sm:py-20">
      <div className="wrap">
        {eyebrow && <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">{eyebrow}</p>}
        <h2 className="max-w-3xl text-2xl font-semibold tracking-tight text-ink text-balance sm:text-3xl">{title}</h2>
        {intro && (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted text-pretty">
            <Inline text={intro} />
          </p>
        )}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

export function Card({ children, className = '', ...rest }: ComponentProps<'div'>) {
  return <div className={`rounded-2xl border border-line bg-panel p-5 sm:p-6 ${className}`} {...rest}>{children}</div>
}

/** The plan's progress: stacked bar, per-track bars, gate pills. Same colours as the README card. */
export function ProgressCard({ c, compact = false }: { c: Content; compact?: boolean }) {
  const n = countBy(tasks)
  const total = tasks.length
  const pct = total ? Math.round((100 * n.done) / total) : 0
  const wip = tasks.filter((t) => t.state === 'in-progress')
  const green = gates.filter((g) => g.state === 'green').length
  return (
    <Card className="relative overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="num text-5xl font-bold tracking-tight text-ink">{pct}%</span>
          <div>
            <p className="text-sm font-semibold text-ink">{c.progress.title}</p>
            <p className="num text-sm text-muted">
              {n.done} {c.progress.of} {total} {c.progress.tasks} · {n['in-progress']} {c.states['in-progress']} · {n.free} {c.states.free}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-line" role="img" aria-label={`${pct}% ${c.progress.done}`}>
        {stateOrder.map((s) =>
          n[s] ? <div key={s} style={{ width: `${(100 * n[s]) / total}%`, background: stateColor[s] }} title={`${c.states[s]}: ${n[s]}`} /> : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
        {stateOrder.filter((s) => n[s]).map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: stateColor[s] }} aria-hidden />
            {c.states[s]} <span className="num font-medium text-ink-2">{n[s]}</span>
          </li>
        ))}
      </ul>

      {!compact && (
        <div className="mt-6 grid gap-3">
          {trackOrder.map((tr) => {
            const list = tasks.filter((t) => t.track === tr)
            const tn = countBy(list)
            return (
              <div key={tr} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[13rem_1fr_3.5rem]">
                <span className="truncate text-muted">{c.tracks[tr]}</span>
                <div className="flex h-2 overflow-hidden rounded-full bg-line">
                  <div style={{ width: `${(100 * tn.done) / list.length}%`, background: stateColor.done }} />
                  <div style={{ width: `${(100 * tn['in-progress']) / list.length}%`, background: stateColor['in-progress'] }} />
                </div>
                <span className="num text-right text-ink-2">{tn.done}/{list.length}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted">
          {c.progress.gatesTitle} <span className="num text-ink-2">{green}/{gates.length}</span> {c.progress.gatesGreen}
        </span>
        {gates.map((g) => {
          const label = c.progress.gateStates[g.state] ?? g.state
          const style = gateStyle[g.state] ?? gateFallback
          return (
            <span
              key={g.id}
              title={`${g.id} · ${g.name}: ${label}`}
              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
              style={{ background: style.background, color: style.color }}
            >
              {g.id}
              <span className="sr-only">: {label}</span>
            </span>
          )
        })}
      </div>

      <p className="mt-5 text-sm text-muted">
        <span className="font-medium text-ink-2">{c.progress.inProgressNow}:</span>{' '}
        {wip.length ? wip.map((t) => `${t.id} — ${t.title}`).join(' · ') : c.progress.nothingInProgress}
      </p>
      {!compact && <p className="mt-2 text-xs text-muted/80">{c.progress.note}</p>}
    </Card>
  )
}

/** The effort-weighted estimate: the intro above the table, then the stage table. Same style as the advanced tables. */
export function EffortSection({ c, id, eyebrow }: { c: Content; id?: string; eyebrow?: string }) {
  const e = c.effort
  return (
    <Section id={id} eyebrow={eyebrow} title={e.title} intro={e.intro}>
      <Card className="overflow-x-auto p-0 sm:p-0" role="region" aria-label={e.title} tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
              {e.head.map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {e.rows.map((r, i) => {
              const total = i === e.rows.length - 1
              return (
                <tr key={r[0]} className={`border-b border-line-soft last:border-0 ${total ? 'font-semibold text-ink' : ''}`}>
                  {r.map((cell, j) => (
                    <td key={j} className={`px-5 py-3 align-top ${j === 0 ? 'text-ink' : 'text-ink-2'} ${j >= 2 ? 'num' : ''}`}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </Section>
  )
}
