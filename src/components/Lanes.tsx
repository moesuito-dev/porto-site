import type { Content } from '../content/types'

/** The way of a picture request, today and native. The step that goes away is the one in orange. */
export function Lanes({ c }: { c: Content }) {
  const { today, native } = c.lanes
  return (
    <div className="grid gap-8">
      <Lane name={today.name} steps={today.steps} marked={1} tone="today" />
      <Lane name={native.name} steps={native.steps} marked={0} tone="native" />
    </div>
  )
}

function Lane({ name, steps, marked, tone }: { name: string; steps: string[]; marked: number; tone: 'today' | 'native' }) {
  return (
    <div>
      <h3 className="mb-3 text-[15px] font-semibold text-ink">{name}</h3>
      <ol className={`lane lane-${tone} grid gap-7 sm:gap-8 ${steps.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
        {steps.map((step, i) => (
          <li key={step} className={`lane-step ${i === marked ? 'lane-mark' : ''}`}>{step}</li>
        ))}
      </ol>
    </div>
  )
}
