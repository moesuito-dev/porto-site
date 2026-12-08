import { useEffect, useMemo, useState } from 'react'
import type { Content, TaskState, Track } from '../content/types'
import { countBy, gates as gateStates, stateOrder, tasks, trackOrder } from '../content'
import { advancedSectionIds, isAdvancedSectionId } from '../content/sections'
import { Card, EffortSection, EvidenceBadge, Inline, ProgressCard, Section, StateBadge, gateFallback, gateStyle } from './ui'

export function Advanced({ c }: { c: Content }) {
  const a = c.advanced

  // The lazy Advanced chunk mounts after App's first effect. Scroll here, once
  // the section ids actually exist, so a cold #gates/#state link lands correctly.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!isAdvancedSectionId(id)) return
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [])

  const gateStateLabel = (id: string) => {
    const state = gateStates.find((g) => g.id === id)?.state ?? 'not started'
    return c.progress.gateStates[state] ?? state
  }
  return (
    <>
      <section className="relative">
        <div className="wrap relative pt-10 pb-8 sm:pt-16 sm:pb-12">
          <p className="enter mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">plan · v3</p>
          <h1 className="enter enter-2 max-w-3xl text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-[44px]">{a.intro.title}</h1>
          <p className="enter enter-3 mt-4 max-w-3xl text-[15px] leading-relaxed text-ink-2 sm:text-base"><Inline text={a.intro.lead} /></p>
          <nav className="enter enter-3 mt-8 flex flex-wrap gap-2" aria-label={a.intro.title}>
            {advancedSectionIds.map((id) => (
              <a key={id} href={`#${id}`} className="glass rounded-full px-3.5 py-1.5 text-xs text-ink-2 shadow-none transition hover:text-white">
                {id === 'effort' ? c.effort.title : (a[id] as { title: string }).title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <Section id="state" eyebrow="status" title={a.state.title} intro={a.state.intro}>
        <Card className="overflow-x-auto p-0 sm:p-0" role="region" aria-label={a.state.title} tabIndex={0}>
          <table className="w-full min-w-[36rem] text-left text-sm">
            <tbody>
              {a.state.rows.map((r) => (
                <tr key={r.metric} className="border-b border-line-soft last:border-0">
                  <th scope="row" className="w-[38%] px-5 py-3 font-normal text-muted"><Inline text={r.metric} /></th>
                  <td className="num px-5 py-3 text-ink-2"><Inline text={r.value} /></td>
                  <td className="px-5 py-3 text-right"><EvidenceBadge kind={r.evidence} label={c.evidence[r.evidence]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-4 max-w-3xl text-sm text-muted"><Inline text={a.state.note} /></p>
      </Section>

      <Section id="base" eyebrow="larp" title={a.base.title} intro={a.base.intro}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {a.base.points.map((p) => (
            <Card key={p.title}>
              <h3 className="font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={p.text} /></p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="approach" eyebrow="hooks" title={a.approach.title} intro={a.approach.intro}>
        <div className="grid gap-4 md:grid-cols-2">
          {a.approach.points.map((p) => (
            <Card key={p.title}>
              <h3 className="font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={p.text} /></p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="architecture" eyebrow="architecture" title={a.architecture.title} intro={a.architecture.intro}>
        <div className="grid gap-2">
          {[...a.architecture.layers].reverse().map((l, i) => (
            <div
              key={l.name}
              className="grid gap-2 glass rounded-2xl shadow-none px-5 py-4 sm:grid-cols-[11rem_1fr_12rem] sm:items-center"
              style={{ borderLeft: `3px solid rgb(255 60 172 / ${0.9 - i * 0.2})` }}
            >
              <span className="font-mono text-sm font-semibold text-ink">{l.name}</span>
              <span className="text-sm text-ink-2">{l.what}</span>
              <span className="text-xs text-muted sm:text-right">{l.origin}</span>
            </div>
          ))}
        </div>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {a.architecture.notes.map((n) => (
            <li key={n} className="flex gap-3 text-sm leading-relaxed text-ink-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span><Inline text={n} /></span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="memory" eyebrow="memory" title={a.memory.title} intro={a.memory.intro}>
        <Card className="overflow-x-auto p-0 sm:p-0" role="region" aria-label={a.memory.title} tabIndex={0}>
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                {a.memory.head.map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {a.memory.rows.map((r) => (
                <tr key={r[0]} className="border-b border-line-soft last:border-0">
                  {r.map((cell, i) => (
                    <td key={i} className={`px-5 py-3 ${i === 0 ? 'text-ink' : 'text-ink-2'}`}><Inline text={cell} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <ul className="mt-6 space-y-2">
          {a.memory.rules.map((r) => (
            <li key={r} className="flex gap-3 text-sm text-ink-2"><span className="text-accent" aria-hidden>→</span>{r}</li>
          ))}
        </ul>
      </Section>

      <Section id="rt" eyebrow="DXR" title={a.rt.title} intro={a.rt.intro}>
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <Card>
            <ul className="space-y-4">
              {a.rt.points.map((p) => (
                <li key={p} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span><Inline text={p} /></span>
                </li>
              ))}
            </ul>
          </Card>
          <div className="grid gap-3">
            {a.rt.gates.map((g) => (
              <Card key={g.id} className="flex gap-4 p-4 sm:p-4">
                <GatePill id={g.id} stateLabel={gateStateLabel(g.id)} />
                <p className="text-sm leading-relaxed text-muted">{g.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section id="work" eyebrow="tracks · stages" title={a.work.title} intro={a.work.intro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {a.work.tracks.map((t) => (
            <Card key={t.prefix}>
              <p className="font-mono text-[22px] font-semibold text-accent sm:text-[26px]">{t.prefix}</p>
              <h3 className="mt-2 font-semibold text-ink">{t.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.what}</p>
              <p className="mt-3 text-xs text-muted/80"><Inline text={t.where} /></p>
            </Card>
          ))}
        </div>
        <ol className="mt-6 grid gap-2">
          {a.work.stages.map((s) => (
            <li key={s.name} className="grid gap-2 glass rounded-2xl shadow-none px-5 py-4 md:grid-cols-[13rem_1fr_16rem]">
              <span className="font-semibold text-ink">{s.name}</span>
              <span className="text-sm text-ink-2"><Inline text={s.what} /></span>
              <span className="text-xs text-muted md:text-right"><Inline text={s.ends} /></span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="gates" eyebrow="G1–G9" title={a.gates.title} intro={a.gates.intro}>
        <Card className="overflow-x-auto p-0 sm:p-0" role="region" aria-label={a.gates.title} tabIndex={0}>
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                {a.gates.head.map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {a.gates.items.map((g) => (
                <tr key={g.id} className="border-b border-line-soft align-top last:border-0">
                  <td className="px-5 py-3"><GatePill id={g.id} stateLabel={gateStateLabel(g.id)} /></td>
                  <td className="px-5 py-3 text-ink-2">{gateStateLabel(g.id)}</td>
                  <td className="px-5 py-3 font-medium text-ink">{g.name}</td>
                  <td className="px-5 py-3 text-ink-2">{g.criterion}</td>
                  <td className="px-5 py-3 text-muted">{g.ifFails}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-4 text-sm text-ink-2"><Inline text={a.gates.rule} /></p>
      </Section>

      <Section id="path" eyebrow="critical path" title={a.path.title} intro={a.path.intro}>
        <div className="flex flex-wrap gap-2">
          {a.path.chain.map((step) => (
            <span key={step} className="rounded-lg border border-accent/25 bg-accent/5 px-3 py-2 font-mono text-xs text-ink-2">{step}</span>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {a.path.serial.map((s) => (
            <Card key={s.title}>
              <h3 className="font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={s.text} /></p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="tasks" eyebrow="tasks" title={a.tasks.title} intro={a.tasks.intro}>
        <ProgressCard c={c} />
        <TaskList c={c} />
      </Section>

      <EffortSection c={c} id="effort" eyebrow="estimate" />

      <Section id="decisions" eyebrow="decisions" title={a.decisions.title} intro={a.decisions.intro}>
        <div className="grid gap-2 md:grid-cols-2">
          {a.decisions.items.map((d) => (
            <div key={d.id} className="flex items-start gap-3 glass rounded-2xl shadow-none px-4 py-3">
              <span className="font-mono text-xs text-accent">ADR {d.id}</span>
              <span className="flex-1 text-sm text-ink-2"><Inline text={d.title} /></span>
              {d.proposed && <span className="rounded-full border border-dashed border-amber-300/50 px-2 py-0.5 text-[11px] text-amber-200">proposed</span>}
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-2">{a.decisions.living}</p>
      </Section>

      <Section id="contribute" eyebrow="contribute" title={a.contribute.title} intro={a.contribute.intro}>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {a.contribute.steps.map((s, i) => (
            <li key={s.title}>
              <Card className="h-full">
                <p className="font-mono text-xs text-accent">0{i + 1}</p>
                <h3 className="mt-1 font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={s.text} /></p>
              </Card>
            </li>
          ))}
        </ol>
        <ul className="mt-6 grid gap-2 md:grid-cols-2">
          {a.contribute.rules.map((r) => (
            <li key={r} className="flex gap-3 text-sm text-ink-2"><span className="text-accent" aria-hidden>→</span><span><Inline text={r} /></span></li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="risks" title={a.risks.title}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {a.risks.items.map((r) => (
            <Card key={r.title}>
              <h3 className="font-semibold text-ink">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{r.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section eyebrow="do-not-do" title={a.doNot.title} intro={a.doNot.intro}>
        <Card className="border-rose-400/20">
          <ul className="grid gap-3 md:grid-cols-2">
            {a.doNot.items.map((d) => (
              <li key={d} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                <span className="font-mono text-rose-300" aria-hidden>×</span>
                <span><Inline text={d} /></span>
              </li>
            ))}
          </ul>
        </Card>
      </Section>
    </>
  )
}

function GatePill({ id, stateLabel }: { id: string; stateLabel: string }) {
  const g = gateStates.find((x) => x.id === id)
  const style = (g && gateStyle[g.state]) || gateFallback
  return (
    <span
      className="inline-block shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
      style={{ background: style.background, color: style.color }}
      title={`${id} · ${stateLabel}`}
    >
      {id}
      <span className="sr-only">: {stateLabel}</span>
    </span>
  )
}

function TaskList({ c }: { c: Content }) {
  const [track, setTrack] = useState<Track | 'all'>('all')
  const [state, setState] = useState<TaskState | 'all'>('all')
  const list = useMemo(
    () => tasks.filter((t) => (track === 'all' || t.track === track) && (state === 'all' || t.state === state)),
    [track, state],
  )
  const n = countBy(tasks.filter((t) => track === 'all' || t.track === track))
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs transition ${active ? 'border-accent/60 bg-accent/10 text-ink' : 'border-line bg-panel text-muted hover:text-ink'}`
  return (
    <div className="mt-8">
      <div role="group" aria-label={c.advanced.tasks.byTrack} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={track === 'all'} className={chip(track === 'all')} onClick={() => setTrack('all')}>{c.advanced.tasks.allTracks}</button>
        {trackOrder.map((t) => (
          <button key={t} type="button" aria-pressed={track === t} className={chip(track === t)} onClick={() => setTrack(t)}>{c.tracks[t]}</button>
        ))}
      </div>
      <div role="group" aria-label={c.advanced.tasks.byState} className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={state === 'all'} className={chip(state === 'all')} onClick={() => setState('all')}>{c.advanced.tasks.allStates}</button>
        {stateOrder.filter((s) => n[s]).map((s) => (
          <button key={s} type="button" aria-pressed={state === s} className={chip(state === s)} onClick={() => setState(s)}>
            {c.states[s]} <span className="num text-muted">{n[s]}</span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{list.length} {c.advanced.tasks.results}</p>
      <ul className="mt-5 grid gap-2 md:grid-cols-2">
        {list.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 glass rounded-2xl shadow-none px-4 py-3">
            <span className="w-12 shrink-0 font-mono text-sm font-semibold text-accent">{t.id}</span>
            <span className="min-w-0 flex-1 text-sm text-ink-2">
              {c.advanced.tasks.labels[t.id] ?? c.tracks[t.track]}
              {(t.blockedBy.length > 0 || t.gates.length > 0) && t.state !== 'done' && (
                <span className="mt-0.5 block text-xs text-muted">← {[...t.blockedBy, ...t.gates].join(', ')}</span>
              )}
            </span>
            <StateBadge state={t.state} label={c.states[t.state]} />
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-muted">{c.advanced.tasks.empty}</li>}
      </ul>
    </div>
  )
}
