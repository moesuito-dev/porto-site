import type { Content, Lang } from '../content/types'
import { links } from '../content'
import { Card, EffortSection, EvidenceBadge, Inline, ProgressCard, Section } from './ui'

export function Simple({ c, lang, onAdvanced }: { c: Content; lang: Lang; onAdvanced: () => void }) {
  const game = lang === 'pt' ? 'jogo' : 'game'
  const s = c.simple
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="wrap relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <p className="enter mb-5 font-mono text-xs uppercase tracking-[0.2em] text-accent">{s.hero.eyebrow}</p>
            <h1 className="enter enter-2 text-4xl font-semibold leading-[1.08] tracking-tight text-ink text-balance sm:text-5xl">{s.hero.title}</h1>
            <p className="enter enter-3 mt-6 max-w-xl text-lg leading-relaxed text-ink-2 text-pretty">
              <Inline text={s.hero.lead} />
            </p>
            <div className="enter enter-3 mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onAdvanced}
                className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
              >
                {s.hero.ctaAdvanced} →
              </button>
              <a
                href={links.discord}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-line bg-panel px-5 py-3 text-sm font-semibold text-ink transition hover:border-[#5865f2] hover:text-white"
              >
                {s.hero.ctaDiscord} ↗
              </a>
              <a
                href={links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-line bg-panel px-5 py-3 text-sm font-semibold text-ink transition hover:border-[#ff0000] hover:text-white"
              >
                {s.hero.ctaYoutube} ↗
              </a>
            </div>
          </div>
          <div className="enter enter-3">
            <ProgressCard c={c} compact />
          </div>
        </div>
      </section>

      {/* Where we are today */}
      <Section eyebrow="01" title={s.now.title} intro={s.now.intro}>
        <ol className="grid gap-4 md:grid-cols-3">
          {s.now.items.map((it, i) => (
            <li key={it.title}>
              <Card className={`h-full ${i === 0 ? 'border-orange-400/20' : i === 1 ? 'border-line' : 'border-accent/30'}`}>
                <p className={`mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider ${i === 0 ? 'text-orange-300' : i === 1 ? 'text-muted' : 'text-accent'}`}>
                  <span className={`size-2 rounded-full ${i === 0 ? 'bg-orange-300' : i === 1 ? 'bg-muted' : 'bg-accent'}`} aria-hidden /> {it.tag}
                </p>
                <h3 className="text-lg font-semibold text-ink">{it.title}</h3>
                <p className="mt-2 leading-relaxed text-muted"><Inline text={it.text} /></p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      {/* Analogy */}
      <Section eyebrow="02" title={s.analogy.title} intro={s.analogy.intro}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-orange-400/20">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-orange-300">
              <span className="size-2 rounded-full bg-orange-300" aria-hidden /> VIctory
            </p>
            <h3 className="text-lg font-semibold text-ink">{s.analogy.today.title}</h3>
            <p className="mt-2 leading-relaxed text-muted"><Inline text={s.analogy.today.text} /></p>
            <FlowLine slow game={game} />
          </Card>
          <Card className="border-accent/30">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
              <span className="size-2 rounded-full bg-accent" aria-hidden /> Porto
            </p>
            <h3 className="text-lg font-semibold text-ink">{s.analogy.porto.title}</h3>
            <p className="mt-2 leading-relaxed text-muted"><Inline text={s.analogy.porto.text} /></p>
            <FlowLine game={game} />
          </Card>
        </div>
        <p className="mt-6 text-center text-lg font-medium text-ink-2 text-balance">{s.analogy.punch}</p>
      </Section>

      {/* Why */}
      <Section eyebrow="03" title={s.why.title} intro={s.why.intro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.why.stats.map((st) => (
            <Card key={st.value}>
              <p className="num text-3xl font-semibold tracking-tight text-ink">{st.value}</p>
              <p className="mt-2 min-h-12 text-sm leading-relaxed text-muted">{st.label}</p>
              <div className="mt-4"><EvidenceBadge kind={st.evidence} label={c.evidence[st.evidence]} /></div>
            </Card>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-ink-2"><Inline text={s.why.note} /></p>
      </Section>

      {/* Goals */}
      <Section eyebrow="04" title={s.goals.title} intro={s.goals.intro}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {s.goals.items.map((g) => (
            <Card key={g.title}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-ink">{g.title}</h3>
                <EvidenceBadge kind={g.evidence} label={c.evidence[g.evidence]} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={g.text} /></p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Road */}
      <Section eyebrow="05" title={s.road.title} intro={s.road.intro}>
        <ol className="grid gap-3 md:grid-cols-5">
          {s.road.stages.map((st, i) => (
            <li key={st.title} className="relative">
              <Card className={`h-full ${i < 2 ? 'border-accent/30' : ''}`}>
                <p className="font-mono text-xs text-muted">0{i}</p>
                <h3 className="mt-1 font-semibold text-ink">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{st.text}</p>
                <p className={`mt-4 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${i < 2 ? 'bg-accent/15 text-accent' : i === 2 ? 'bg-yellow-300/10 text-yellow-200' : 'bg-line text-muted'}`}>
                  {st.when}
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <ProgressCard c={c} />
        </div>
      </Section>

      {/* Effort-weighted estimate, beside the task count */}
      <EffortSection c={c} eyebrow="06" />

      {/* Recent decisions, in plain words */}
      <Section eyebrow="07" title={s.decisions.title} intro={s.decisions.intro}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {s.decisions.items.map((d) => (
            <Card key={d.id}>
              <p className="font-mono text-xs text-accent">ADR {d.id}</p>
              <h3 className="mt-1 font-semibold text-ink">{d.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={d.text} /></p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Expectations + what it is not */}
      <Section eyebrow="08" title={s.expect.title} intro={s.expect.intro}>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <ul className="space-y-4">
              {s.expect.items.map((it) => (
                <li key={it} className="flex gap-3 leading-relaxed text-ink-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span><Inline text={it} /></span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="border-rose-400/20">
            <h3 className="font-semibold text-ink">{s.notIs.title}</h3>
            <ul className="mt-4 space-y-3">
              {s.notIs.items.map((it) => (
                <li key={it} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="font-mono text-rose-300" aria-hidden>×</span>
                  <span>{it}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      {/* Help */}
      <Section eyebrow="09" title={s.help.title} intro={s.help.intro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.help.items.map((h) => (
            <Card key={h.title}>
              <h3 className="font-semibold text-ink">{h.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#5865f2]/40 bg-[#5865f2]/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-ink-2">{s.help.cta}</p>
          <a
            href={links.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-xl bg-[#5865f2] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#4752c4]"
          >
            {c.meta.discord} ↗
          </a>
          <a
            href={links.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-xl bg-[#cc0000] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#a30000]"
          >
            {c.meta.youtube} ↗
          </a>
        </div>
      </Section>

      {/* FAQ */}
      <Section eyebrow="10" title={s.faq.title}>
        <div className="grid gap-3 md:grid-cols-2">
          {s.faq.items.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-panel p-5 open:border-accent/30">
              <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">
                <span className="mr-2 inline-block text-accent transition group-open:rotate-45" aria-hidden>+</span>
                {f.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  )
}

/** A small illustration: many hops through a translator (slow), or one direct line. */
function FlowLine({ slow = false, game }: { slow?: boolean; game: string }) {
  const color = slow ? '#fdba74' : '#5eead4'
  return (
    <svg viewBox="0 0 320 44" className="mt-5 h-11 w-full" aria-hidden>
      <rect x="2" y="12" width="56" height="20" rx="6" fill="none" stroke="#3b4553" />
      <text x="30" y="26" textAnchor="middle" fontSize="10" fill="#8f9aab" fontFamily="JetBrains Mono Variable, monospace">{game}</text>
      {slow ? (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={84 + i * 44} y="16" width="28" height="12" rx="3" fill="none" stroke={color} strokeOpacity="0.7" />
          ))}
          <line x1="58" y1="22" x2="262" y2="22" stroke={color} strokeWidth="1.5" className="flow" strokeOpacity="0.6" />
        </>
      ) : (
        <line x1="58" y1="22" x2="262" y2="22" stroke={color} strokeWidth="2.5" className="flow" />
      )}
      <rect x="262" y="12" width="56" height="20" rx="6" fill="none" stroke="#3b4553" />
      <text x="290" y="26" textAnchor="middle" fontSize="10" fill="#8f9aab" fontFamily="JetBrains Mono Variable, monospace">PC</text>
    </svg>
  )
}
