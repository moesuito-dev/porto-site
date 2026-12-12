import { Fragment, type ComponentProps, type ReactNode } from 'react'
import type { Content, Evidence, TaskState } from '../content/types'
import { gates, stateOrder, sum, trackCounts, trackOrder } from '../content'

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
  done: '#c084fc',
  'in-progress': '#ffd166',
  free: '#05d9e8',
  blocked: '#6b5b8a',
  'needs-maintainer': '#ff8c42',
  open: '#a99bc4',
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
  green: { background: '#34d399', color: '#0e0720' },
  red: { background: '#ff5c7a', color: '#0e0720' },
  'at risk': { background: '#ff8c42', color: '#0e0720' },
  'in progress': { background: '#ffd166', color: '#0e0720' },
  // #e2d6f5 on #4a3670 is above 7:1; the bright states keep the night-purple void text.
  'not started': { background: '#4a3670', color: '#e2d6f5' },
}
export const gateFallback = gateStyle['not started']

export function Section({ id, eyebrow, title, intro, children }: { id?: string; eyebrow?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-12 sm:py-16">
      <div className="wrap">
        {eyebrow && <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent [text-shadow:0_0_12px_rgb(255_60_172/0.5)]">{eyebrow}</p>}
        <h2 className="max-w-3xl text-[22px] font-semibold tracking-tight text-ink text-balance sm:text-[26px]">{title}</h2>
        {intro && (
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted text-pretty">
            <Inline text={intro} />
          </p>
        )}
        <div className="mt-7">{children}</div>
      </div>
    </section>
  )
}

export function Card({ children, className = '', ...rest }: ComponentProps<'div'>) {
  return <div className={`glass rounded-[18px] p-4 sm:p-5 ${className}`} {...rest}>{children}</div>
}

/** The plan's progress: stacked bar, per-track bars, gate pills. Same colours as the README card. */
export function ProgressCard({ c, compact = false }: { c: Content; compact?: boolean }) {
  const n = Object.fromEntries(stateOrder.map((s) => [s, trackOrder.reduce((a, t) => a + trackCounts[t][s], 0)])) as Record<TaskState, number>
  const total = sum(n)
  const pct = total ? Math.round((100 * n.done) / total) : 0
  const wip = trackOrder.filter((t) => trackCounts[t]['in-progress'])
  const green = gates.filter((g) => g.state === 'green').length
  return (
    <Card className="relative overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="num text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">{pct}%</span>
          <div>
            <p className="text-sm font-semibold text-ink">{c.progress.title}</p>
            <p className="num text-sm text-muted">
              {n.done} {c.progress.of} {total} {c.progress.tasks} · {n['in-progress']} {c.states['in-progress']} · {n.free} {c.states.free}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-line" role="img" aria-label={`${pct}% ${c.progress.done}`}>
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
            const tn = trackCounts[tr]
            const all = sum(tn)
            return (
              <div key={tr} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[13rem_1fr_3.5rem]">
                <span className="block min-w-0 truncate text-muted">{c.tracks[tr]}</span>
                <div className="flex h-2 overflow-hidden rounded-full bg-line">
                  <div style={{ width: `${all ? (100 * tn.done) / all : 0}%`, background: stateColor.done }} />
                  <div style={{ width: `${all ? (100 * tn['in-progress']) / all : 0}%`, background: stateColor['in-progress'] }} />
                </div>
                <span className="num text-right text-ink-2">{tn.done}/{all}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted">
          {c.progress.gatesTitle} <span className="num text-ink-2">{green}/{gates.length}</span> {c.progress.gatesGreen}
        </span>
        {gates.map((g) => {
          const label = c.progress.gateStates[g.state] ?? g.state
          const style = gateStyle[g.state] ?? gateFallback
          return (
            <span
              key={g.id}
              title={`${g.id} · ${c.progress.gateHelp[g.id] ?? c.progress.gatesTitle}: ${label}`}
              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
              style={{ background: style.background, color: style.color }}
            >
              {g.id}
              <span className="sr-only">: {label}</span>
            </span>
          )
        })}
      </div>

      <p className="mt-4 text-sm text-muted">
        <span className="font-medium text-ink-2">{c.progress.inProgressNow}:</span>{' '}
        {wip.length ? wip.map((t) => `${c.tracks[t]}: ${trackCounts[t]['in-progress']}`).join(' · ') : c.progress.nothingInProgress}
      </p>
      <p className="mt-2 text-xs text-muted/80">{c.progress.note}</p>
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

/** Small line icons (our own drawings), sized by the parent's font size. */
export function Icon({ name, className = 'size-4' }: { name: 'arrow' | 'chat' | 'play' | 'doc' | 'download'; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
      {name === 'download' && <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />}
      {name === 'arrow' && <path d="M5 12h14M13 6l6 6-6 6" />}
      {name === 'chat' && <path d="M4 5h16v11H9l-5 4z M8 10h.01M12 10h.01M16 10h.01" />}
      {name === 'play' && (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
        </>
      )}
      {name === 'doc' && <path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6M10 17h6" />}
    </svg>
  )
}
