import { useMemo, useState, type ReactNode } from 'react'
import type { Content } from '../content/types'
import { Card, Inline } from './ui'

// ---------- reading the game's own log, in the browser (the file never leaves the PC) ----------
const ANSI = /\x1b\[[0-9;]*m/g
const SAMPLE = /^(\d{4}-\d\d-\d\dT[\d:.]+)Z\s+INFO victory_gpu::host: ([\d.]+) fps, ([\d.]+) ms\/frame \(([\d.]+) preparing/
interface Perf { fps: number; ms: number; low: number; min: number; max: number; n: number; minutes: number; series: number[]; hist: number[]; errors: number }
interface Head { console?: string; up?: string; fg?: string; rt?: string }

const round = (v: number, d = 2) => +v.toFixed(d)

function summarize(ms: number[], all: number, errors: number): Perf | null {
  if (ms.length < 3) return null
  const fps = ms.map((m) => 1000 / m)
  const sf = [...fps].sort((a, b) => a - b)
  const step = Math.max(1, Math.ceil(ms.length / 60))
  const series: number[] = []
  for (let i = 0; i < ms.length; i += step) { const sl = ms.slice(i, i + step); series.push(round(sl.reduce((a, b) => a + b, 0) / sl.length, 1)) }
  const hist = Array(20).fill(0) as number[]
  ms.forEach((m) => { hist[Math.min(19, Math.floor(m / 10))]++ })
  return {
    fps: round(fps.reduce((a, b) => a + b, 0) / fps.length), ms: round(ms.reduce((a, b) => a + b, 0) / ms.length),
    low: round(sf[Math.floor(0.05 * sf.length)]), min: round(sf[0]), max: round(sf[sf.length - 1]),
    n: ms.length, minutes: round((all * 5) / 60, 1), series, hist, errors,
  }
}

/** The game's play log: one line every 5 s with "NN fps, NN ms/frame (… preparing …), NNN draws/frame". */
function parseGameLog(text: string): { perf: Perf | null; head: Head } {
  const ms: number[] = []
  let all = 0, errors = 0
  const head: Head = {}
  for (const raw of text.split(/\r?\n/)) {
    if (raw.startsWith('# console=')) {
      const sw = raw.match(/VICTORY_BVH_BUILDER=(\d)/)
      head.rt = sw ? (sw[1] === '1' ? 'Ligado' : 'Desligado') : undefined
      continue
    }
    const line = raw.replace(ANSI, '')
    if (line.startsWith('upscaling')) {
      const tech = ['DLSS', 'FSR', 'XeSS'].find((t) => line.includes(t))
      const q = line.match(/the (\w+) scale/)
      head.up = tech ? `${tech} ${q ? q[1][0].toUpperCase() + q[1].slice(1) : ''}`.trim() : 'Nenhum'
      head.fg = /frame generation on/.test(line) ? 'Ligada' : 'Desligada'
    } else if (line.startsWith('console ') && !head.console) head.console = line.slice(8).trim()
    else if (line.includes(' ERROR ')) errors++
    if (line.includes('ms/frame')) {
      const m = line.match(SAMPLE)
      if (m) {
        all++
        const draws = line.match(/(\d+) draws\/frame/)
        if (draws && +draws[1] >= 100) ms.push(+m[3]) // menus and loading are left out
      }
    }
  }
  return { perf: summarize(ms, all, errors), head }
}

/** PresentMon / CapFrameX / OCAT csv: a MsBetweenPresents or FrameTime column. */
function parseFrameCsv(text: string): Perf | null {
  const lines = text.trim().split(/\r?\n/)
  const hdr = lines[0].split(/[,;\t]/).map((h) => h.trim().toLowerCase())
  const i = hdr.findIndex((h) => h === 'msbetweenpresents' || h === 'frametime')
  if (i < 0) return null
  const ms = lines.slice(1).map((l) => parseFloat(l.split(/[,;\t]/)[i])).filter((v) => v > 0 && v < 2000)
  const p = summarize(ms, 0, 0)
  if (p) p.minutes = round(ms.reduce((a, b) => a + b, 0) / 60000, 1)
  return p
}

// ---------- form pieces ----------
function Chips<T extends string | number>({ value, onChange, items, label }: { value: T | null; onChange: (v: T) => void; items: [T, string][]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([v, t]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${value === v ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-panel-2 text-ink-2 hover:border-muted hover:text-ink'}`}>
          {t}
        </button>
      ))}
    </div>
  )
}
function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium text-ink">{label}{hint && <span className="ml-2 font-normal text-muted">{hint}</span>}</p>
      {children}
    </div>
  )
}
const inputCls = 'w-full rounded-lg border border-line bg-panel-2 px-3 py-2 text-sm text-ink placeholder:text-muted/60'
function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: ReactNode }) {
  return (
    <Card className="grid gap-5">
      <div className="flex items-baseline gap-3">
        <span className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink">{n}</span>
        <div><h3 className="text-lg font-semibold text-ink">{title}</h3>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
      </div>
      {children}
    </Card>
  )
}

const GPUS: Record<string, string[]> = {
  NVIDIA: ['RTX 5090', 'RTX 5080', 'RTX 5070 Ti', 'RTX 5070', 'RTX 5060 Ti', 'RTX 5060', 'RTX 4090', 'RTX 4080 Super', 'RTX 4070 Ti Super', 'RTX 4070 Super', 'RTX 4070', 'RTX 4060 Ti', 'RTX 4060', 'RTX 3090', 'RTX 3080', 'RTX 3070', 'RTX 3060 Ti', 'RTX 3060', 'RTX 2080 Ti', 'RTX 2070', 'RTX 2060', 'GTX 1660 Super', 'GTX 1650', 'GTX 1060'],
  AMD: ['RX 9070 XT', 'RX 9070', 'RX 7900 XTX', 'RX 7900 XT', 'RX 7800 XT', 'RX 7700 XT', 'RX 7600', 'RX 6800 XT', 'RX 6700 XT', 'RX 6600', 'RX 580'],
  Intel: ['Arc B580', 'Arc B570', 'Arc A770', 'Arc A750', 'Arc A580'],
}
const UPS = ['Nenhum', 'DLSS Quality', 'DLSS Balanced', 'DLSS Performance', 'FSR Quality', 'FSR Balanced', 'XeSS Quality']
const FEATURE_KEYS = ['lighting', 'shadows', 'textures', 'characters', 'vegetation', 'water', 'sky', 'reflections', 'raytracing', 'vehicles', 'hud']
const PIC = [0, 0.25, 0.5, 0.75, 1]

export function Report({ c }: { c: Content }) {
  const t = c.report
  const [f, setF] = useState({
    gpu: '', gpuOther: '', cpu: '', ram: 0, os: 'Windows', up: '', fg: '', rt: '', res: '', console: '', engine: '' as '' | 'victory' | 'porto',
    step: null as number | null, crashes: 0, vramUsed: '', ramUsed: '', vramOut: false, ramFull: false,
    picture: null as number | null, features: {} as Record<string, number>, evidence: '', notes: '', nick: '', agree: false,
    mFps: '', mMin: '', mMax: '', mMinutes: '',
  })
  const [perf, setPerf] = useState<Perf | null>(null)
  const [logName, setLogName] = useState('')
  const [logErr, setLogErr] = useState('')
  const [sent, setSent] = useState('')
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((o) => ({ ...o, [k]: v }))

  async function onFile(file?: File) {
    setLogErr('')
    if (!file) return
    setLogName(file.name)
    const text = await file.text()
    const isCsv = /\.csv$/i.test(file.name) || /^[^\n]*(MsBetweenPresents|FrameTime)/i.test(text.slice(0, 400))
    if (isCsv) {
      const p = parseFrameCsv(text)
      if (!p) return setLogErr(t.logBad), setPerf(null)
      setPerf(p)
      return
    }
    const { perf: p, head } = parseGameLog(text)
    if (!p) return setLogErr(t.logBad), setPerf(null)
    setPerf(p)
    setF((o) => ({ ...o, up: head.up ?? o.up, fg: head.fg ?? o.fg, rt: head.rt ?? o.rt, console: head.console ?? o.console }))
  }

  const gpu = f.gpu === '__other' ? f.gpuOther.trim() : f.gpu
  const manual = !perf && +f.mFps > 0
  const num = (s: string) => (s.trim() === '' || isNaN(+s) ? null : +s)
  const link = f.evidence.trim()
  const linkOk = !link || /^https?:\/\//i.test(link)

  const missing: string[] = []
  if (!gpu) missing.push(t.gpu)
  if (!f.cpu.trim()) missing.push(t.cpu)
  if (!f.ram) missing.push(t.ram)
  if (!f.engine) missing.push(t.engineTitle)
  if (!f.up) missing.push(t.upscaler)
  if (!f.rt) missing.push(t.rt)
  if (!perf && !manual) missing.push(t.logTitle)
  if (f.step == null) missing.push(t.stepTitle)
  if (!linkOk) missing.push(t.link)
  if (!f.agree) missing.push(t.agree)

  const payload = useMemo(() => {
    const base = perf ?? { fps: +f.mFps || 0, ms: +f.mFps ? round(1000 / +f.mFps) : 0, low: +f.mMin || +f.mFps || 0, min: +f.mMin || 0, max: +f.mMax || 0, n: 0, minutes: +f.mMinutes || 0, series: [], hist: [], errors: 0 }
    return {
      v: 1,
      date: new Date().toISOString().slice(0, 19),
      engine: f.engine || undefined,
      gpu, cpu: f.cpu.trim(), ram: f.ram, os: f.os, up: f.up, fg: f.fg || 'Desligada', rt: f.rt, res: f.res, console: f.console || undefined,
      fps: base.fps, ms: base.ms, low: base.low, min: base.min, max: base.max, minutes: base.minutes, samples: base.n,
      crashes: f.crashes, crash: f.crashes > 0, errors: base.errors, source: perf ? 'log' : 'manual',
      series: base.series, hist: base.hist,
      report: {
        step: f.step, vram: num(f.vramUsed), ram_used: num(f.ramUsed), vram_out: f.vramOut, ram_full: f.ramFull,
        picture: f.picture, features: f.features, evidence: link || undefined, notes: f.notes.trim().slice(0, 500) || undefined,
      },
      nick: f.nick.trim() || undefined,
    }
  }, [f, perf, gpu, link])

  const json = JSON.stringify(payload, null, 1)
  const slim = JSON.stringify({ ...payload, series: undefined, hist: undefined })
  const body = `${t.issueIntro}\n\n\`\`\`json\n${json.length < 5000 ? json : slim}\n\`\`\``
  const issueUrl = `https://github.com/moesuito-dev/porto-site/issues/new?labels=${encodeURIComponent('teste')}&title=${encodeURIComponent(`Teste (${f.engine || '?'}): ${gpu || '?'} / ${f.up || '?'} / ${payload.fps} fps`)}&body=${encodeURIComponent(body)}`
  const ready = missing.length === 0

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = `porto-teste-${payload.date.slice(0, 10)}.json`
    a.click()
    setSent('download')
  }
  const copy = async () => { await navigator.clipboard.writeText(body); setSent('copy') }

  return (
    <>
      <section className="relative overflow-hidden border-b border-line-soft py-14 sm:py-16">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="wrap relative">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">{c.meta.tabs.report.label}</p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink text-balance sm:text-4xl">{t.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted"><Inline text={t.intro} /></p>
          <p className="mt-4 max-w-3xl rounded-xl border border-line bg-panel/70 p-4 text-sm leading-relaxed text-ink-2"><Inline text={t.privacy} /></p>
        </div>
      </section>

      <div className="wrap grid gap-5 py-10">
        <Step n={1} title={t.pcTitle} sub={t.pcSub}>
          <Field label={t.gpu}>
            <select className={inputCls} value={f.gpu} onChange={(e) => set('gpu', e.target.value)}>
              <option value="">{t.pick}</option>
              {Object.entries(GPUS).map(([v, l]) => <optgroup key={v} label={v}>{l.map((g) => <option key={g} value={g}>{g}</option>)}</optgroup>)}
              <option value="__other">{t.other}</option>
            </select>
            {f.gpu === '__other' && <input className={inputCls} placeholder={t.gpuOther} value={f.gpuOther} onChange={(e) => set('gpuOther', e.target.value)} />}
          </Field>
          <Field label={t.cpu} hint={t.cpuHint}><input className={inputCls} placeholder="Ryzen 5 5600X" value={f.cpu} onChange={(e) => set('cpu', e.target.value)} maxLength={60} /></Field>
          <Field label={t.ram}><Chips label={t.ram} value={f.ram || null} onChange={(v) => set('ram', v)} items={[[8, '8 GB'], [16, '16 GB'], [32, '32 GB'], [48, '48 GB'], [64, '64 GB'], [128, '128 GB']]} /></Field>
          <Field label={t.os}><Chips label={t.os} value={f.os} onChange={(v) => set('os', v)} items={[['Windows', 'Windows'], ['Linux', 'Linux']]} /></Field>
        </Step>

        <Step n={2} title={t.settingsTitle} sub={t.settingsSub}>
          <Field label={t.engineTitle} hint={t.engineSub}><Chips label={t.engineTitle} value={f.engine || null} onChange={(v) => set('engine', v)} items={[['victory', t.engineVictory], ['porto', t.enginePorto]]} /></Field>
          <Field label={t.upscaler}><Chips label={t.upscaler} value={f.up || null} onChange={(v) => set('up', v)} items={UPS.map((u) => [u, u === 'Nenhum' ? t.none : u])} /></Field>
          <Field label={t.fg}><Chips label={t.fg} value={f.fg || null} onChange={(v) => set('fg', v)} items={[['Desligada', t.off], ['Ligada', t.on]]} /></Field>
          <Field label={t.rt}><Chips label={t.rt} value={f.rt || null} onChange={(v) => set('rt', v)} items={[['Desligado', t.off], ['Ligado', t.on]]} /></Field>
          <Field label={t.res}><Chips label={t.res} value={f.res || null} onChange={(v) => set('res', v)} items={[['1080p', '1080p'], ['1440p', '1440p'], ['4K', '4K']]} /></Field>
        </Step>

        <Step n={3} title={t.logTitle} sub={t.logSub}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2 rounded-xl border border-dashed border-line p-4">
              <p className="text-sm font-medium text-ink">{t.logGame}</p>
              <p className="text-xs leading-relaxed text-muted"><Inline text={t.logWhere} /></p>
              <input type="file" accept=".log,.txt,.csv" onChange={(e) => onFile(e.target.files?.[0])} className="text-sm text-ink-2 file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-accent-ink" />
              <p className="text-xs text-muted">{t.logCsv}</p>
              {logErr && <p className="text-sm text-rose-300">{logErr}</p>}
            </div>
            <div className="grid content-start gap-2 rounded-xl border border-line bg-panel-2 p-4 text-sm">
              {perf ? (
                <>
                  <p className="font-medium text-emerald-300">✓ {logName}</p>
                  <p className="num text-ink-2">{perf.fps} FPS · {perf.ms} ms · {t.low} {perf.low}</p>
                  <p className="num text-muted">{perf.n} {t.samples} · {perf.minutes} min</p>
                </>
              ) : <p className="text-muted">{t.logWait}</p>}
            </div>
          </div>
          {!perf && (
            <Field label={t.manualTitle} hint={t.manualHint}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {([['mFps', t.avg], ['mMin', t.min], ['mMax', t.max], ['mMinutes', t.minutes]] as const).map(([k, l]) => (
                  <label key={k} className="grid gap-1 text-xs text-muted">{l}<input inputMode="decimal" className={inputCls} value={f[k]} onChange={(e) => set(k, e.target.value)} /></label>
                ))}
              </div>
            </Field>
          )}
        </Step>

        <Step n={4} title={t.stepTitle} sub={t.stepSub}>
          <Chips label={t.stepTitle} value={f.step} onChange={(v) => set('step', v)} items={t.steps.map((s, i) => [i, s] as [number, string])} />
          <Field label={t.crashes}><Chips label={t.crashes} value={Math.min(f.crashes, 5)} onChange={(v) => set('crashes', v)} items={[[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5+']]} /></Field>
        </Step>

        <Step n={5} title={t.memTitle} sub={t.memSub}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm text-ink">{t.vramUsed}<input inputMode="decimal" className={inputCls} value={f.vramUsed} onChange={(e) => set('vramUsed', e.target.value)} placeholder="10.5" /></label>
            <label className="grid gap-1 text-sm text-ink">{t.ramUsed}<input inputMode="decimal" className={inputCls} value={f.ramUsed} onChange={(e) => set('ramUsed', e.target.value)} placeholder="22" /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            {([['vramOut', t.vramOut], ['ramFull', t.ramFull]] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={f[k]} onClick={() => set(k, !f[k])} className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${f[k] ? 'border-rose-300 bg-rose-300/15 text-rose-200' : 'border-line bg-panel-2 text-ink-2 hover:text-ink'}`}>{l}</button>
            ))}
          </div>
        </Step>

        <Step n={6} title={t.picTitle} sub={t.picSub}>
          <Chips label={t.picTitle} value={f.picture} onChange={(v) => set('picture', v)} items={t.picSteps.map((s, i) => [PIC[i], s] as [number, string])} />
          <div className="grid gap-2">
            {FEATURE_KEYS.map((k, i) => (
              <div key={k} className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-2 last:border-0">
                <span className="text-sm text-ink-2">{t.features[i]}</span>
                <Chips label={t.features[i]} value={f.features[k] ?? null} onChange={(v) => set('features', { ...f.features, [k]: v })} items={[[2, t.yes], [1, t.partly], [0, t.no]]} />
              </div>
            ))}
          </div>
        </Step>

        <Step n={7} title={t.extraTitle}>
          <Field label={t.link} hint={t.linkHint}><input className={inputCls} placeholder="https://" value={f.evidence} onChange={(e) => set('evidence', e.target.value)} />{!linkOk && <p className="text-xs text-rose-300">{t.linkBad}</p>}</Field>
          <Field label={t.notes}><textarea className={inputCls} rows={3} maxLength={500} value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
          <Field label={t.nick} hint={t.nickHint}><input className={inputCls} maxLength={30} value={f.nick} onChange={(e) => set('nick', e.target.value)} /></Field>
          <label className="flex items-start gap-3 text-sm text-ink-2">
            <input type="checkbox" className="mt-1 size-4 accent-[#5eead4]" checked={f.agree} onChange={(e) => set('agree', e.target.checked)} />
            <span>{t.agree}</span>
          </label>
        </Step>

        <Card className="grid gap-4 border-accent/40">
          <h3 className="text-lg font-semibold text-ink">{t.sendTitle}</h3>
          {!ready && <p className="text-sm text-amber-200">{t.missing}: {missing.join(', ')}.</p>}
          <details className="rounded-xl border border-line bg-panel-2 p-3 text-xs text-muted">
            <summary className="cursor-pointer text-sm text-ink-2">{t.preview}</summary>
            <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono">{json}</pre>
          </details>
          <div className="flex flex-wrap gap-3">
            <a href={ready ? issueUrl : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ready} onClick={(e) => { if (!ready) e.preventDefault(); else setSent('github') }}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${ready ? 'bg-accent text-accent-ink hover:bg-accent-strong' : 'cursor-not-allowed bg-line text-muted'}`}>{t.sendGithub}</a>
            <button type="button" disabled={!ready} onClick={download} className="rounded-xl border border-line bg-panel-2 px-5 py-2.5 text-sm font-medium text-ink-2 transition enabled:hover:text-ink disabled:opacity-50">{t.download}</button>
            <button type="button" disabled={!ready} onClick={copy} className="rounded-xl border border-line bg-panel-2 px-5 py-2.5 text-sm font-medium text-ink-2 transition enabled:hover:text-ink disabled:opacity-50">{t.copy}</button>
          </div>
          {sent && <p className="text-sm text-emerald-300">{sent === 'github' ? t.sentGithub : sent === 'download' ? t.sentDownload : t.sentCopy}</p>}
          <p className="text-xs leading-relaxed text-muted">{t.after}</p>
        </Card>
      </div>
    </>
  )
}
