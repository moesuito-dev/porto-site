import type { Content, Lang } from '../content/types'
import { links } from '../content'
import { Download } from './Download'
import { Card, EffortSection, EvidenceBadge, Icon, Inline, ProgressCard, Section } from './ui'

export function Simple({ c, lang, onAdvanced }: { c: Content; lang: Lang; onAdvanced: () => void }) {
  const game = lang === 'pt' ? 'jogo' : 'game'
  const s = c.simple
  return (
    <>
      {/* Hero: the logo, a two-tone title and the calls to action over the photo backdrop (App renders it) */}
      <section className="relative">
        <div className="wrap flex flex-col items-center pt-7 pb-12 text-center sm:pt-8 sm:pb-14">
          <img
            src={`${import.meta.env.BASE_URL}brand/porto-logo.png`}
            srcSet={`${import.meta.env.BASE_URL}brand/porto-logo.png 1x, ${import.meta.env.BASE_URL}brand/porto-logo@2x.png 2x`}
            alt="Porto"
            width={600}
            height={359}
            fetchPriority="high"
            className="enter mb-4 h-auto w-36 drop-shadow-[0_0_30px_rgb(255_60_172/0.4)] sm:w-[190px]"
          />
          <p className="enter glass mb-4 rounded-full px-3.5 py-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-ink-2 shadow-none">{s.hero.eyebrow}</p>
          <TwoToneTitle text={s.hero.title} />
          <p className="enter enter-3 mt-4 max-w-3xl text-sm leading-relaxed text-ink-2 text-pretty sm:text-[15px]">
            <Inline text={s.hero.lead} />
          </p>
          <Download c={c} />
          <div className="enter enter-3 mt-4 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={onAdvanced} className="btn-glass">
              {s.hero.ctaAdvanced} <Icon name="arrow" />
            </button>
            <a href={links.discord} target="_blank" rel="noopener noreferrer" className="btn-glass">
              <Icon name="chat" /> {s.hero.ctaDiscord} <span aria-hidden className="text-muted">↗</span>
            </a>
            <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="btn-glass">
              <Icon name="play" /> {s.hero.ctaYoutube} <span aria-hidden className="text-muted">↗</span>
            </a>
          </div>
          <div className="enter enter-3 mt-5 w-full max-w-3xl text-left">
            <ProgressCard c={c} compact />
          </div>
        </div>
      </section>

      {/* Where we are today */}
      <Section eyebrow="01" title={s.now.title} intro={s.now.intro}>
        <ol className="grid gap-4 md:grid-cols-3">
          {s.now.items.map((it, i) => (
            <li key={it.title}>
              <Card className={`h-full ${i === 0 ? 'border-orange-400/20' : i === 1 ? 'border-accent/30' : 'border-line'}`}>
                <p className={`mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider ${i === 0 ? 'text-orange-300' : i === 1 ? 'text-accent' : 'text-muted'}`}>
                  <span className={`size-2 rounded-full ${i === 0 ? 'bg-orange-300' : i === 1 ? 'bg-accent' : 'bg-muted'}`} aria-hidden /> {it.tag}
                </p>
                <h3 className="text-base font-semibold text-ink">{it.title}</h3>
                <p className="mt-2 leading-relaxed text-muted"><Inline text={it.text} /></p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      {/* Why the base moved to larp */}
      <Section eyebrow="02" title={s.base.title} intro={s.base.intro}>
        <div className="grid gap-4 md:grid-cols-2">
          {s.base.items.map((it) => (
            <Card key={it.title}>
              <h3 className="text-base font-semibold text-ink">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Inline text={it.text} /></p>
            </Card>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-ink-2"><Inline text={s.base.note} /></p>
      </Section>

      {/* Analogy */}
      <Section eyebrow="03" title={s.analogy.title} intro={s.analogy.intro}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-orange-400/20">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-orange-300">
              <span className="size-2 rounded-full bg-orange-300" aria-hidden /> VIctory
            </p>
            <h3 className="text-base font-semibold text-ink">{s.analogy.today.title}</h3>
            <p className="mt-2 leading-relaxed text-muted"><Inline text={s.analogy.today.text} /></p>
            <FlowLine slow game={game} />
          </Card>
          <Card className="border-accent/30">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
              <span className="size-2 rounded-full bg-accent" aria-hidden /> Porto
            </p>
            <h3 className="text-base font-semibold text-ink">{s.analogy.porto.title}</h3>
            <p className="mt-2 leading-relaxed text-muted"><Inline text={s.analogy.porto.text} /></p>
            <FlowLine game={game} />
          </Card>
        </div>
        <p className="mt-6 text-center text-lg font-medium text-ink-2 text-balance">{s.analogy.punch}</p>
      </Section>

      {/* Why */}
      <Section eyebrow="04" title={s.why.title} intro={s.why.intro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.why.stats.map((st) => (
            <Card key={st.value}>
              <p className="num text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">{st.value}</p>
              <p className="mt-2 min-h-12 text-sm leading-relaxed text-muted">{st.label}</p>
              <div className="mt-4"><EvidenceBadge kind={st.evidence} label={c.evidence[st.evidence]} /></div>
            </Card>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-ink-2"><Inline text={s.why.note} /></p>
      </Section>

      {/* Goals */}
      <Section eyebrow="05" title={s.goals.title} intro={s.goals.intro}>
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
      <Section eyebrow="06" title={s.road.title} intro={s.road.intro}>
        <ol className="grid gap-3 md:grid-cols-5">
          {s.road.stages.map((st, i) => (
            <li key={st.title} className="relative">
              <Card className={`h-full ${i < 3 ? 'border-accent/30' : ''}`}>
                <p className="font-mono text-xs text-muted">0{i}</p>
                <h3 className="mt-1 font-semibold text-ink">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{st.text}</p>
                <p className={`mt-4 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${i < 3 ? 'bg-accent/15 text-accent' : i === 3 ? 'bg-yellow-300/10 text-yellow-200' : 'bg-line text-muted'}`}>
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
      <EffortSection c={c} eyebrow="07" />

      {/* Recent decisions, in plain words */}
      <Section eyebrow="08" title={s.decisions.title} intro={s.decisions.intro}>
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
      <Section eyebrow="09" title={s.expect.title} intro={s.expect.intro}>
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
      <Section eyebrow="10" title={s.help.title} intro={s.help.intro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.help.items.map((h) => (
            <Card key={h.title}>
              <h3 className="font-semibold text-ink">{h.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
            </Card>
          ))}
        </div>
        <div className="glass mt-6 flex flex-col gap-4 rounded-[20px] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-ink-2">{s.help.cta}</p>
          <a
            href={links.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass shrink-0"
          >
            <Icon name="chat" /> {c.meta.discord} <span aria-hidden className="text-muted">↗</span>
          </a>
          <a
            href={links.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass shrink-0"
          >
            <Icon name="play" /> {c.meta.youtube} <span aria-hidden className="text-muted">↗</span>
          </a>
        </div>
      </Section>

      {/* FAQ */}
      <Section eyebrow="11" title={s.faq.title}>
        <div className="grid gap-3 md:grid-cols-2">
          {s.faq.items.map((f) => (
            <details key={f.q} className="glass group rounded-[20px] p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-ink marker:hidden">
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
  const color = slow ? '#ff8c42' : '#05d9e8'
  return (
    <svg viewBox="0 0 320 44" className="mt-5 h-11 w-full" aria-hidden>
      <rect x="2" y="12" width="56" height="20" rx="6" fill="none" stroke="#4a3670" />
      <text x="30" y="26" textAnchor="middle" fontSize="10" fill="#b8a9d4" fontFamily="JetBrains Mono Variable, monospace">{game}</text>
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
      <rect x="262" y="12" width="56" height="20" rx="6" fill="none" stroke="#4a3670" />
      <text x="290" y="26" textAnchor="middle" fontSize="10" fill="#b8a9d4" fontFamily="JetBrains Mono Variable, monospace">PC</text>
    </svg>
  )
}


/** The hero title in two tones: up to the first comma in white, the rest in the sunset gradient. */
function TwoToneTitle({ text }: { text: string }) {
  const cut = text.indexOf(', ')
  const first = cut > 0 ? text.slice(0, cut + 1) : text
  const rest = cut > 0 ? text.slice(cut + 2) : ''
  return (
    <h1 className="enter enter-2 max-w-6xl text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] text-pretty sm:text-[44px] lg:text-[50px]">
      <span className="text-white">{first}</span>
      {rest && (
        <>
          {' '}
          <span className="text-sunset block pb-1">{rest}</span>
        </>
      )}
    </h1>
  )
}
