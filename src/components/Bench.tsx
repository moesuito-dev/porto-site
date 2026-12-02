import { lazy, Suspense, useCallback, useMemo, useState, type ReactNode } from 'react'
import type { Content } from '../content/types'
import bench from '../content/bench.json'
import { Card, Inline, Section } from './ui'
import type { Bar3D } from './Chart3D'

const Chart3D = lazy(() => import('./Chart3D').then((m) => ({ default: m.Chart3D })))
const VENDOR_COLOR: Record<string, string> = { NVIDIA: '#76b900', AMD: '#ed1c24', 'Intel Arc': '#0071c5', Intel: '#0071c5' }
const gpuVendor = (g: string) => (/Arc/i.test(g) ? 'Intel Arc' : /^(RX|Radeon)/i.test(g) ? 'AMD' : 'NVIDIA')
const cpuVendor = (c: string) => (/Ryzen|Threadripper|EPYC|Athlon/i.test(c) ? 'AMD' : 'Intel')

/** Front row: each maker's median. Back row: its best models. The overall top three get the gold mark. */
function vendorBars(list: Row[], model: (r: Row) => string, vendor: (m: string) => string, perVendor = 4): Bar3D[] {
  const byModel = groupBy(list, model).map(([k, v]) => ({ k, n: v.length, v: median(v.map((r) => r.fps)) ?? 0, ven: vendor(k) }))
  const vendors = [...new Set(byModel.map((m) => m.ven))]
  const vb = vendors.map((ven) => { const rs = list.filter((r) => vendor(model(r)) === ven); return { ven, n: rs.length, v: median(rs.map((r) => r.fps)) ?? 0 } }).sort((a, b) => b.v - a.v)
  const top3 = new Set([...byModel].sort((a, b) => b.v - a.v).slice(0, 3).map((m) => m.k))
  const models = vb.flatMap((x) => byModel.filter((m) => m.ven === x.ven).sort((a, b) => b.v - a.v).slice(0, perVendor))
  return [
    ...vb.map((x, i): Bar3D => ({ label: x.ven, value: x.v, n: x.n, color: VENDOR_COLOR[x.ven] ?? '#5eead4', row: 0, best: i === 0 && vb.length > 1 })),
    ...models.map((m): Bar3D => ({ label: m.k.replace(/^(RTX|GTX|RX) /, '').replace(' Super', ' S').replace(/^Ryzen /, 'R').replace(/^Core /, ''), value: m.v, n: m.n, color: VENDOR_COLOR[m.ven] ?? '#5eead4', row: 1, best: top3.has(m.k) })),
  ]
}

interface Report {
  step: number | null
  vram: number | null
  ram_used: number | null
  vram_out?: boolean
  ram_full?: boolean
  picture: number | null
  features?: Record<string, number>
}
interface Row {
  id: string
  t: string
  date: string
  gpu: string
  cpu: string
  ram: number
  up: string
  fg: string
  rt: string
  engine?: 'victory' | 'porto'
  fps: number
  ms: number
  low: number
  minutes: number
  crash: boolean
  errors: number
  report?: Report
}

const rows = bench.sessions as unknown as Row[]
const FEATURE_KEYS = ['lighting', 'shadows', 'textures', 'characters', 'vegetation', 'water', 'sky', 'reflections', 'raytracing', 'vehicles', 'hud']
const PICTURE_VALUES = [0, 0.25, 0.5, 0.75, 1]

const median = (a: number[]) => {
  if (!a.length) return null
  const s = [...a].sort((x, y) => x - y)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const quant = (a: number[], p: number) => {
  if (!a.length) return null
  const s = [...a].sort((x, y) => x - y)
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]
}
const f1 = (v: number | null) => (v == null ? '—' : v.toFixed(1))
function groupBy<T>(list: T[], key: (r: T) => string) {
  const m = new Map<string, T[]>()
  for (const r of list) m.set(key(r), [...(m.get(key(r)) ?? []), r])
  return [...m.entries()]
}

function Seg<T extends string | number>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: [T, string][] }) {
  return (
    <div className="flex rounded-lg border border-line bg-panel p-0.5 text-sm" role="group">
      {items.map(([v, label]) => (
        <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`rounded-md px-3 py-1.5 font-medium transition ${value === v ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}

function Tile({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel-2 p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="num mt-1 text-2xl font-semibold text-ink">{value}</p>
      {sub && <p className="num mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  )
}

function Meters({ items, unit, total, c }: { items: { k: string; v: number; n?: number }[]; unit: string; total?: number; c: Content }) {
  const max = total ?? Math.max(...items.map((i) => i.v), 1)
  if (!items.length) return <p className="text-sm text-muted">{c.bench.noData}</p>
  return (
    <ul className="grid gap-2">
      {items.map((i) => (
        <li key={i.k} className="grid grid-cols-1 items-center gap-1 text-sm sm:grid-cols-[12rem_1fr_12.5rem] sm:gap-3">
          <span className="truncate text-ink-2" title={i.k}>{i.k}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-line">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(2, (i.v / max) * 100)}%` }} />
          </span>
          <span className="num text-left text-muted sm:whitespace-nowrap sm:text-right">
            <b className="font-semibold text-ink">{unit === '%' ? Math.round((i.v / max) * 100) : f1(i.v)}</b> {unit}
            {i.n != null && <> · {i.n} {c.bench.tests}</>}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Hist({ counts, step }: { counts: number[]; step: number }) {
  const max = Math.max(...counts, 1)
  return (
    <div className="flex h-44 items-end gap-1.5" role="img" aria-label="histogram">
      {counts.map((n, i) => (
        <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="num text-xs text-muted">{n || ''}</span>
          <div className="w-full rounded-t bg-accent/80" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 3 : 0 }} />
          <span className="num text-[11px] text-muted">{i * step}{i === counts.length - 1 ? '+' : ''}</span>
        </div>
      ))}
    </div>
  )
}

function Line({ points }: { points: { k: string; v: number }[] }) {
  if (!points.length) return null
  const W = 640, H = 200, P = 28
  const max = Math.max(...points.map((p) => p.v)) * 1.2
  const x = (i: number) => P + ((W - P * 2) * (points.length > 1 ? i / (points.length - 1) : 0.5))
  const y = (v: number) => 10 + (H - 40) * (1 - v / max)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="daily">
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1={P} x2={W - 6} y1={10 + ((H - 40) * i) / 3} y2={10 + ((H - 40) * i) / 3} stroke="#232b36" />
          <text x={2} y={14 + ((H - 40) * i) / 3} fill="#8f9aab" fontSize="10">{Math.round(max * (1 - i / 3))}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke="#5eead4" strokeWidth="2.5" />
      {points.map((p, i) => (
        <g key={p.k}>
          <circle cx={x(i)} cy={y(p.v)} r="4" fill="#5eead4" />
          <text x={x(i)} y={H - 8} textAnchor="middle" fill="#8f9aab" fontSize="10">{p.k.slice(5)}</text>
        </g>
      ))}
    </svg>
  )
}

export function Bench({ c }: { c: Content }) {
  const t = c.bench
  const [rt, setRt] = useState<'all' | 'off' | 'on'>('all')
  const [days, setDays] = useState<number>(0)

  const all = useMemo(() => {
    const last = Math.max(...rows.map((r) => new Date(r.date + 'Z').getTime()))
    return days ? rows.filter((r) => new Date(r.date + 'Z').getTime() >= last - days * 864e5) : rows
  }, [days])
  const [eng, setEng] = useState<'all' | 'victory' | 'porto'>('all')
  const a = useMemo(
    () => all.filter((r) => (rt === 'all' || (rt === 'off' ? r.rt === 'Desligado' : r.rt === 'Ligado')) && (eng === 'all' || (r.engine ?? 'victory') === eng)),
    [all, rt, eng],
  )
  // same card on the baseline (Victory) and on Porto
  const vsRows = groupBy(all.filter((r) => rt === 'all' || (rt === 'off' ? r.rt === 'Desligado' : r.rt === 'Ligado')), (r) => r.gpu).map(([k, v]) => {
    const vic = v.filter((r) => (r.engine ?? 'victory') === 'victory')
    const por = v.filter((r) => r.engine === 'porto')
    return { k, vic: vic.length ? median(vic.map((r) => r.fps)) : null, nv: vic.length, por: por.length ? median(por.map((r) => r.fps)) : null, np: por.length }
  }).filter((r) => r.nv + r.np > 0).sort((x, y) => (y.vic ?? 0) - (x.vic ?? 0))
  const portoTests = all.filter((r) => r.engine === 'porto').length

  const fps = a.map((r) => r.fps)
  const hours = a.reduce((s, r) => s + r.minutes, 0) / 60
  const crashes = a.filter((r) => r.crash).length
  const hist = Array(10).fill(0) as number[]
  fps.forEach((v) => hist[Math.min(9, Math.floor(v / 5))]++)

  const byGpu = groupBy(a, (r) => r.gpu).map(([k, v]) => ({ k, n: v.length, v: median(v.map((r) => r.fps)) ?? 0 })).sort((x, y) => y.v - x.v)
  const byCpu = groupBy(a, (r) => r.cpu).map(([k, v]) => ({ k, n: v.length, v: median(v.map((r) => r.fps)) ?? 0 })).sort((x, y) => y.v - x.v).slice(0, 8)
  const byUp = groupBy(a, (r) => r.up + (r.fg === 'Ligada' ? ' + FG' : '')).map(([k, v]) => ({ k, n: v.length, v: median(v.map((r) => r.fps)) ?? 0 })).sort((x, y) => y.v - x.v)
  const byRam = groupBy(a, (r) => `${r.ram} GB`).map(([k, v]) => ({ k: `RAM ${k}`, n: v.length, v: median(v.map((r) => r.fps)) ?? 0 })).sort((x, y) => parseInt(x.k.slice(4)) - parseInt(y.k.slice(4)))
  const daily = groupBy(a, (r) => r.date.slice(0, 10)).sort(([x], [y]) => x.localeCompare(y)).map(([k, v]) => ({ k, v: median(v.map((r) => r.fps)) ?? 0 }))
  const same = groupBy(all, (r) => r.gpu).flatMap(([k, v]) => {
    const off = v.filter((r) => r.rt === 'Desligado'), on = v.filter((r) => r.rt === 'Ligado')
    return off.length && on.length ? [{ k, off: median(off.map((r) => r.fps)) ?? 0, on: median(on.map((r) => r.fps)) ?? 0 }] : []
  })

  const gpuBars = useMemo(() => vendorBars(a, (r) => r.gpu, gpuVendor, 3), [a])
  const cpuBars = useMemo(() => vendorBars(a, (r) => r.cpu, cpuVendor, 3), [a])
  const tip = useCallback((b: Bar3D) => `${b.label}: ${b.value.toFixed(1)} FPS (${t.vendors.median}) · ${b.n} ${t.tests}`, [t])

  const lead = (bars: Bar3D[]) => {
    const v = bars.filter((b) => b.row === 0).sort((x, y) => y.value - x.value)
    return v.length > 1 && v[1].value > 0 ? t.vendors.lead.replace('{a}', v[0].label).replace('{b}', v[1].label).replace('{p}', (((v[0].value / v[1].value) - 1) * 100).toFixed(1)) : ''
  }

  const R = a.filter((r) => r.report)
  const steps = R.map((r) => r.report!.step).filter((v): v is number => v != null)
  const ladder = t.ladder.steps.map((k, i) => ({ k, v: steps.filter((s) => s >= i).length }))
  const vram = R.map((r) => r.report!.vram).filter((v): v is number => v != null)
  const ramU = R.map((r) => r.report!.ram_used).filter((v): v is number => v != null)
  const pic = t.picture.steps.map((k, i) => ({ k, v: R.filter((r) => r.report!.picture === PICTURE_VALUES[i]).length })).reverse()
  const feat = FEATURE_KEYS.map((k, i) => {
    const cnt = [0, 0, 0]
    R.forEach((r) => { const v = r.report!.features?.[k]; if (v != null) cnt[2 - v]++ })
    return { label: t.features.items[i], cnt }
  })
  const latest = [...a].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 12)

  return (
    <>
      <section className="relative overflow-hidden border-b border-line-soft py-14 sm:py-16">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="wrap relative">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">{c.meta.tabs.bench.label}</p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink text-balance sm:text-4xl">{t.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted"><Inline text={t.intro} /></p>
          {bench.preview && (
            <p className="mt-5 inline-flex rounded-full border border-dashed border-amber-300/50 bg-amber-300/5 px-3 py-1 text-xs font-medium text-amber-200">{t.preview}</p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Seg value={rt} onChange={setRt} items={[['all', t.filterRt[0]], ['off', t.filterRt[1]], ['on', t.filterRt[2]]]} />
            <Seg value={days} onChange={setDays} items={[[7, t.filterDays[0]], [30, t.filterDays[1]], [0, t.filterDays[2]]]} />
            <Seg value={eng} onChange={setEng} items={[['all', t.engine.filter[0]], ['victory', t.engine.filter[1]], ['porto', t.engine.filter[2]]]} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <Tile label={t.tiles.testers} value={new Set(a.map((r) => r.t)).size} />
            <Tile label={t.tiles.tests} value={a.length} />
            <Tile label={t.tiles.hours} value={hours.toFixed(1)} />
            <Tile label={t.tiles.fps} value={f1(median(fps))} />
            <Tile label={t.tiles.ms} value={<>{f1(median(a.map((r) => r.ms)))} <small className="text-sm font-normal text-muted">ms</small></>} />
            <Tile label={t.tiles.crashFree} value={`${a.length ? Math.round(((a.length - crashes) / a.length) * 100) : 0}%`} />
          </div>
        </div>
      </section>

      <Section title={t.soon.title} intro={t.soon.intro}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <ul className="grid gap-2.5 text-sm text-ink-2">
              {t.soon.items.map((i) => (
                <li key={i} className="flex gap-3"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{i}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink">{t.soon.stepsTitle}</h3>
            <ol className="grid gap-3 text-sm text-ink-2">
              {t.soon.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="num flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-ink">{i + 1}</span>
                  <span><Inline text={s} /></span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </Section>

      <Section title={t.engine.title} intro={t.engine.sub}>
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <Card className="overflow-x-auto p-0 sm:p-0">
            {vsRows.length ? (
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-muted">{t.engine.head.map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {vsRows.slice(0, 12).map((r) => {
                    const d = r.vic != null && r.por != null ? r.por - r.vic : null
                    return (
                      <tr key={r.k} className="border-b border-line-soft last:border-0">
                        <td className="px-5 py-3 text-ink">{r.k}</td>
                        <td className="num px-5 py-3 text-ink-2">{r.vic != null ? <>{f1(r.vic)} FPS <small className="text-muted">({r.nv})</small></> : '—'}</td>
                        <td className="num px-5 py-3 text-ink-2">{r.por != null ? <>{f1(r.por)} FPS <small className="text-muted">({r.np})</small></> : <span className="text-xs text-amber-200/80">{t.engine.waiting}</span>}</td>
                        <td className={`num px-5 py-3 font-medium ${d == null ? 'text-muted' : d >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{d == null ? '—' : `${d >= 0 ? '+' : ''}${f1(d)}`}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : <p className="p-5 text-sm text-muted">{t.engine.empty}</p>}
          </Card>
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink">{t.engine.baseTitle}</h3>
            <p className="text-sm leading-relaxed text-ink-2"><Inline text={t.engine.baseText} /></p>
            <p className="num mt-4 text-xs text-muted">{t.engine.victory}: {all.filter((r) => (r.engine ?? 'victory') === 'victory').length} · {t.engine.porto}: {portoTests}</p>
          </Card>
        </div>
      </Section>

      <Section title={t.world.title} intro={t.world.sub}>
        <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <div className="grid grid-cols-2 gap-3">
            <Tile label={t.world.median} value={f1(median(fps))} />
            <Tile label={t.world.range} value={`${f1(quant(fps, 0.25))} – ${f1(quant(fps, 0.75))}`} />
            <Tile label={t.world.worst} value={f1(fps.length ? Math.min(...fps) : null)} />
            <Tile label={t.world.best} value={f1(fps.length ? Math.max(...fps) : null)} />
          </div>
          <Card><Hist counts={hist} step={5} /><p className="mt-3 text-xs text-muted">{t.world.histNote}</p></Card>
        </div>
      </Section>

      <Section title={t.vendors.title} intro={t.vendors.sub}>
        <div className="grid gap-5">
          {([[t.vendors.gpuTitle, gpuBars, t.vendors.ariaGpu], [t.vendors.cpuTitle, cpuBars, t.vendors.ariaCpu]] as const).map(([title, bars, aria]) => (
            <Card key={title}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <span className="text-xs text-muted">{t.vendors.drag}</span>
              </div>
              {lead(bars) && <p className="mb-3 text-sm text-ink-2">{lead(bars)}</p>}
              <Suspense fallback={<div className="h-[360px] animate-pulse rounded-xl bg-panel-2 sm:h-[460px]" />}>
                <Chart3D bars={bars} unit="FPS" ariaLabel={aria} tip={tip} />
              </Suspense>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                {(title === t.vendors.cpuTitle ? ['Intel', 'AMD'] : ['NVIDIA', 'AMD', 'Intel Arc']).map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: VENDOR_COLOR[k] }} />{k}</span>
                ))}
                <span className="inline-flex items-center gap-1.5 text-amber-200">★ {t.vendors.best}</span>
              </p>
            </Card>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">{t.vendors.caveat}</p>
      </Section>
      <Section title={t.rt.title} intro={t.rt.sub}>
        <Card className="overflow-x-auto p-0 sm:p-0">
          {same.length ? (
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-muted">{t.rt.head.map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {same.map((r) => (
                  <tr key={r.k} className="border-b border-line-soft last:border-0">
                    <td className="px-5 py-3 text-ink">{r.k}</td>
                    <td className="num px-5 py-3 text-ink-2">{f1(r.off)} FPS</td>
                    <td className="num px-5 py-3 text-ink-2">{f1(r.on)} FPS</td>
                    <td className={`num px-5 py-3 font-medium ${r.on - r.off >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{r.on - r.off >= 0 ? '+' : ''}{f1(r.on - r.off)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="p-5 text-sm text-muted">{t.rt.none}</p>}
        </Card>
      </Section>

      <Section title={t.gpu.title} intro={t.gpu.sub}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card><Meters items={byGpu} unit="FPS" c={c} /></Card>
          <Card><h3 className="mb-4 text-sm font-semibold text-ink">{t.cpu.title}</h3><Meters items={byCpu} unit="FPS" c={c} /></Card>
        </div>
      </Section>

      <Section title={t.daily.title} intro={t.daily.sub}>
        <Card><Line points={daily} /></Card>
      </Section>

      <Section title={t.upscaler.title} intro={t.upscaler.sub}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card><Meters items={byUp} unit="FPS" c={c} /></Card>
          <Card><h3 className="mb-1 text-sm font-semibold text-ink">{t.ram.title}</h3><p className="mb-4 text-xs text-muted">{t.ram.sub}</p><Meters items={byRam} unit="FPS" c={c} /></Card>
        </div>
      </Section>

      <Section title={t.ladder.title} intro={t.ladder.sub}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card><Meters items={ladder} unit="%" total={steps.length || 1} c={c} /></Card>
          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink">{t.picture.title}</h3>
            <Meters items={pic} unit="%" total={pic.reduce((s, x) => s + x.v, 0) || 1} c={c} />
          </Card>
        </div>
      </Section>

      <Section title={t.memory.title} intro={t.memory.sub}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile label={t.memory.vram} value={`${f1(median(vram))} GB`} sub={`${f1(quant(vram, 0.25))} – ${f1(quant(vram, 0.75))}`} />
          <Tile label={t.memory.ram} value={`${f1(median(ramU))} GB`} sub={`${f1(quant(ramU, 0.25))} – ${f1(quant(ramU, 0.75))}`} />
          <Tile label={t.memory.vramOut} value={R.filter((r) => r.report!.vram_out).length} sub={`/ ${R.length}`} />
          <Tile label={t.memory.ramFull} value={R.filter((r) => r.report!.ram_full).length} sub={`/ ${R.length}`} />
        </div>
      </Section>

      <Section title={t.features.title} intro={t.features.sub}>
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-muted">{t.features.head.map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {feat.map((f) => (
                <tr key={f.label} className="border-b border-line-soft last:border-0">
                  <td className="px-5 py-2.5 text-ink">{f.label}</td>
                  <td className="num px-5 py-2.5 text-emerald-300">{f.cnt[0]}</td>
                  <td className="num px-5 py-2.5 text-amber-200">{f.cnt[1]}</td>
                  <td className="num px-5 py-2.5 text-rose-300">{f.cnt[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title={t.crashes.title} intro={t.crashes.sub}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile label={t.crashes.total} value={crashes} />
          <Tile label={t.crashes.free} value={a.length - crashes} />
          <Tile label={t.crashes.perHour} value={hours ? (crashes / hours).toFixed(2) : '—'} />
          <Tile label="Log errors" value={a.reduce((s, r) => s + r.errors, 0)} />
        </div>
      </Section>

      <Section title={t.latest.title}>
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-muted">{t.latest.head.map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {latest.map((r) => (
                <tr key={r.id} className="border-b border-line-soft last:border-0">
                  <td className="num px-5 py-2.5 text-ink-2">{r.date.slice(0, 10)}</td>
                  <td className="px-5 py-2.5 text-ink">{r.gpu}</td>
                  <td className="px-5 py-2.5 text-ink-2">{r.cpu}</td>
                  <td className="px-5 py-2.5 text-ink-2">{r.up}</td>
                  <td className="num px-5 py-2.5 text-ink">{r.fps.toFixed(1)}</td>
                  <td className="px-5 py-2.5 text-muted">{r.rt === 'Ligado' ? 'on' : 'off'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">{t.how}</p>
      </Section>
    </>
  )
}
