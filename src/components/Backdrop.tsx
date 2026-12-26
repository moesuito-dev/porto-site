import { useMemo } from 'react'

const base = import.meta.env.BASE_URL
const picture = (name: string) => ({ backgroundImage: `url("${base}hero/${name}.svg")` })

/** The night city behind the top of every page (scripts/scene.mjs draws it). At Christmas, with snow. */
export function Backdrop({ tall, christmas }: { tall: boolean; christmas: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden ${tall ? 'h-[max(100svh,44rem)] max-lg:h-[62rem]' : 'h-[36rem]'}`}>
      <div className="scene absolute inset-0" style={picture('night')} />
      {christmas && <div data-testid="snow" className="scene absolute inset-0" style={picture('night-snow')} />}
      <div className={`absolute inset-0 ${tall ? 'shade-home' : 'shade-page'}`} />
      {christmas && <Snowfall />}
    </div>
  )
}

/** A light snowfall, behind the words and only as tall as the picture. */
function Snowfall() {
  const flakes = useMemo(() => {
    let s = 11
    const next = () => (s = (s * 16807) % 2147483647) / 2147483647
    return Array.from({ length: 46 }, () => {
      const near = next()
      return {
        left: `${(next() * 100).toFixed(1)}%`,
        top: `${(next() * 100).toFixed(1)}%`,
        width: 2 + near * 3.5,
        height: 2 + near * 3.5,
        opacity: 0.35 + near * 0.5,
        '--fall': `${(26 - near * 12).toFixed(1)}s`,
        '--start': `${(-next() * 26).toFixed(1)}s`,
        '--drift': `${(next() * 90 - 45).toFixed(0)}px`,
      } as React.CSSProperties
    })
  }, [])
  return <div className="snowfall">{flakes.map((style, i) => <span key={i} className="flake" style={style} />)}</div>
}

const colours = ['#ff3cac', '#ffcc5a', '#ff8c42', '#05d9e8']
const SPAN = 132
const SPANS = 22

/** String lights under the header, in the site's own neon colours. */
export function Lights() {
  const bulb = (i: number) => {
    const t = ((i % 4) + 0.5) / 4
    // On the wire's own curve: a parabola 15 deep between two hooks.
    return { x: SPAN * (Math.floor(i / 4) + t), y: 2 + 60 * t * (1 - t) }
  }
  const wire = `M0 2${`q${SPAN / 2} 30 ${SPAN} 0`.repeat(SPANS)}`
  return (
    <svg data-testid="lights" aria-hidden className="lights pointer-events-none absolute top-16 left-1/2 -z-[1] h-10 -translate-x-1/2" width={SPAN * SPANS} height={40} viewBox={`0 0 ${SPAN * SPANS} 40`}>
      <path d={wire} fill="none" stroke="#3b2463" strokeWidth={1.5} />
      {colours.map((colour, k) => (
        <g key={colour} fill={colour} className="bulbs" style={{ animationDelay: `${-k * 1.1}s` }}>
          {Array.from({ length: SPANS }, (_, n) => {
            const { x, y } = bulb(n * 4 + ((k + n) % 4))
            return (
              <g key={n} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <circle cy={7} r={9} opacity={0.22} />
                <path d="M-1.6 0h3.2v2.6h-3.2z" fill="#6b5b8a" />
                <path d="M-2.4 2.4h4.8c1.9 3.4 1 7.4-2.4 9.6-3.4-2.2-4.3-6.2-2.4-9.6z" />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}
