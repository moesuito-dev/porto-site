import { formatDate, nativeProgress } from '../content'
import type { Content, Lang } from '../content/types'
import { Lanes } from '../components/Lanes'
import { Icon, Inline, OnPage, PageHead, Rows, Section } from '../components/ui'

// Milliseconds of work of the eight recording threads in one frame, as measured. The sources of every figure of
// this page are kept outside the repository, with whoever reviews it.
const share = { ours: 71, rest: 134 - 71 }
const phaseOne = { light: [104.6, 127.0], heavy: [145.3, 181.3] } as const

const number = (n: number, lang: Lang, digits = 0) => n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export default function Native({ c, lang }: { c: Content; lang: Lang }) {
  const n = c.native
  return (
    <>
      <PageHead title={n.title} lead={n.lead}>
        <p className="enter enter-3 mt-6 text-ink"><strong>{n.status}</strong> <span className="text-ink-2">{n.updated} {formatDate(nativeProgress.updated, lang)}.</span></p>
        <OnPage label={n.onPage} parts={[['translator', n.what.title], ['cost', n.cost.title], ['measure', n.measure.title], ['phase-1', n.one.title.split(':')[0]], ['phase-2', n.two.title.split(':')[0]], ['goal', n.goal.title]]} />
      </PageHead>

      <Section id="translator" title={n.what.title}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <Prose text={n.what.text} />
          <Aside {...n.what.aside} />
        </div>
        <div className="mt-14"><Lanes c={c} /></div>
      </Section>

      <Section id="cost" title={n.cost.title} intro={n.cost.intro} band>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Prose text={[n.cost.text]} />
          <Share t={n.cost.chart} lang={lang} />
        </div>
        <div className="mt-12"><Rows items={n.cost.facts} /></div>
      </Section>

      <Section id="measure" title={n.measure.title} intro={n.measure.intro}>
        <Rows items={n.measure.items} />
        <div className="mt-10 max-w-3xl"><Aside {...n.measure.meter} /></div>
      </Section>

      <Section id="phase-1" title={n.one.title} intro={n.one.text} band>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-ink">{n.one.worked.title}</h3>
              <ul className="mt-3 space-y-2.5 leading-relaxed text-ink-2">
                {n.one.worked.items.map((it) => (
                  <li key={it} className="flex gap-3"><Icon name="check" className="mt-1 size-5 text-cyan" /><span><Inline text={it} /></span></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-ink">{n.one.failed.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2"><Inline text={n.one.failed.text} /></p>
            </div>
          </div>
          <PhaseOne t={n.one.chart} lang={lang} />
        </div>
        <div className="mt-12 max-w-[70ch]">
          <h3 className="text-xl font-semibold text-ink">{n.one.why.title}</h3>
          <p className="mt-3 text-[17px] leading-relaxed text-ink-2 text-pretty">{n.one.why.text}</p>
        </div>
      </Section>

      <Section id="phase-2" title={n.two.title}>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <Prose text={n.two.text} />
          <SunShadow t={n.two.drawing} />
        </div>
        <h3 className="mt-12 text-xl font-semibold text-ink">{n.two.findings}</h3>
        <ul className="mt-5 grid gap-5 md:grid-cols-2">
          {n.two.items.map((it) => (
            <li key={it.title} className="card">
              <p className={`text-sm font-semibold ${it.solved ? 'text-cyan' : 'text-sunset-plain'}`}>{it.solved ? n.two.solved : n.two.open}</p>
              <h4 className="mt-1 text-[19px] leading-snug font-semibold text-ink">{it.title}</h4>
              <p className="mt-2 leading-relaxed text-ink-2 text-pretty">{it.text}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-14 text-xl font-semibold text-ink">{n.two.steps}</h3>
        <ol className="mt-5 max-w-3xl" data-testid="native-steps">
          {nativeProgress.steps.map((s) => (
            <li key={s.en} className="step" data-state={s.state}>
              <span className="step-mark" aria-hidden>{s.state === 'done' && <Icon name="check" className="size-3.5" />}</span>
              <span className={s.state === 'next' ? 'text-ink-2' : 'font-medium text-ink'}>{s[lang]}</span>
              <span className={`text-sm ${s.state === 'now' ? 'font-semibold text-sunset-plain' : 'text-muted'}`}>{n.two.states[s.state]}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="goal" title={n.goal.title} intro={n.goal.text} band>
        <Rows items={n.goal.who} />
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Aside {...n.goal.stays} />
          <p className="self-center text-xl leading-relaxed font-medium text-balance text-ink">{n.goal.promise}</p>
        </div>
      </Section>
    </>
  )
}

function Prose({ text }: { text: string[] }) {
  return <div className="max-w-[65ch] space-y-5 text-[17px] leading-relaxed text-ink-2 text-pretty">{text.map((p) => <p key={p}><Inline text={p} /></p>)}</div>
}

function Aside({ title, text }: { title: string; text: string }) {
  return (
    <div className="card self-start">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 leading-relaxed text-ink-2 text-pretty">{text}</p>
    </div>
  )
}

/** What a shadow map is: the sun sees the roof and the street, not what stands behind the building. */
function SunShadow({ t }: { t: Content['native']['two']['drawing'] }) {
  return (
    <svg role="img" aria-label={t.alt} viewBox="0 0 520 330" className="h-auto w-full rounded-2xl border border-line bg-panel">
      <path d="M110 34 20 276h180V150zM110 34l90 116h80l178 126h62v-80z" fill="#ffcc5a" opacity=".14" />
      <path d="M280 150 458 276H280z" fill="#0e0720" opacity=".8" />
      <path d="M0 276h520" stroke="#6b5b8a" strokeWidth="3" />
      <path d="M200 150h80v126h-80z" fill="#3b2463" />
      <path d="M200 150h80" stroke="#ffcc5a" strokeWidth="4" />
      <path d="M200 150v126" stroke="#ffcc5a" strokeWidth="4" />
      <path d="M214 168h14v16h-14zM252 168h14v16h-14zM214 200h14v16h-14zM252 200h14v16h-14zM214 232h14v16h-14zM252 232h14v16h-14z" fill="#170c2e" />
      <path d="M302 272v-13l10-3 11-12h28l11 12 12 4v12z" fill="#6b5b8a" />
      <circle cx="318" cy="271" r="6.5" fill="#0e0720" stroke="#b8a9d4" strokeWidth="2" /><circle cx="358" cy="271" r="6.5" fill="#0e0720" stroke="#b8a9d4" strokeWidth="2" />
      <g stroke="#ffcc5a" strokeWidth="2" strokeDasharray="6 6"><path d="M110 34 197 146M110 34 456 275M110 34 92 274" /></g>
      <circle cx="110" cy="34" r="22" fill="#ff9a4d" />
      <g fill="#e2d6f5" fontSize="17">
        <text x="146" y="38">{t.sun}</text>
        <text x="20" y="306">{t.lit}</text>
        <text x="282" y="306">{t.shadow}</text>
      </g>
    </svg>
  )
}

/** One frame's work, cut in two: the translator and the rest. */
function Share({ t, lang }: { t: Content['native']['cost']['chart']; lang: Lang }) {
  const parts = [
    { name: t.ours, ms: share.ours, fill: 'bg-bar-today' },
    { name: t.rest, ms: share.rest, fill: 'bg-quiet' },
  ]
  return (
    <figure>
      <h3 className="font-semibold text-ink">{t.title}</h3>
      <div aria-hidden className="mt-4 flex h-14 gap-0.5">
        {parts.map((p) => <div key={p.name} className={`${p.fill} first:rounded-l-md last:rounded-r-md`} style={{ flexGrow: p.ms }} />)}
      </div>
      <dl className="mt-4 space-y-2">
        {parts.map((p) => (
          <div key={p.name} className="flex items-baseline gap-3">
            <dt className="flex flex-1 items-center gap-2.5 text-ink-2"><span aria-hidden className={`size-3 rounded-[3px] ${p.fill}`} />{p.name}</dt>
            <dd className="num font-semibold text-ink">{number(p.ms, lang)} ms</dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-4 text-[15px] leading-relaxed text-muted">{t.note}</figcaption>
    </figure>
  )
}

/** Today's path beside phase 1, in a light and in a heavy scene. */
function PhaseOne({ t, lang }: { t: Content['native']['one']['chart']; lang: Lang }) {
  const most = phaseOne.heavy[1]
  return (
    <figure>
      <h3 className="font-semibold text-ink">{t.title}</h3>
      <div className="mt-5 space-y-6">
        {([[t.light, phaseOne.light], [t.heavy, phaseOne.heavy]] as const).map(([scene, pair]) => (
          <div key={scene}>
            <p className="mb-2 text-[15px] text-ink">{scene}</p>
            <dl className="space-y-1.5">
              {([[t.today, 'bg-bar-today'], [t.ours, 'bg-bar-native']] as const).map(([name, fill], i) => (
                <div key={name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:grid-cols-[8.5rem_1fr]">
                  <dt className="text-[15px] text-ink-2">{name}</dt>
                  <dd className="num flex items-center gap-3 text-[15px] font-semibold text-ink">
                    <span aria-hidden className={`h-5 rounded-r ${fill}`} style={{ width: `calc((100% - 5.5rem) * ${pair[i] / most})` }} />
                    {number(pair[i], lang, 1)} ms
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <figcaption className="mt-5 text-[15px] leading-relaxed text-muted">{t.note}</figcaption>
    </figure>
  )
}
