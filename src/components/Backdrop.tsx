import { heroFocus, heroImage } from '../content/hero'

// Deterministic dots (left %, top %, size px, colour, duration s, delay s, sideways drift px).
const dots: [number, number, number, string, number, number, number][] = [
  [8, 22, 3, '#ff3cac', 19, 0, 14],
  [17, 64, 2, '#ffffff', 23, -6, -10],
  [26, 34, 2, '#05d9e8', 17, -3, 8],
  [34, 78, 3, '#ff8c42', 21, -9, -12],
  [44, 18, 2, '#ffffff', 25, -2, 10],
  [52, 56, 3, '#ff3cac', 18, -11, -8],
  [61, 28, 2, '#05d9e8', 22, -5, 12],
  [69, 70, 2, '#ffffff', 20, -14, -6],
  [77, 40, 3, '#ff8c42', 24, -7, 10],
  [86, 16, 2, '#ff3cac', 19, -4, -12],
  [92, 58, 2, '#05d9e8', 21, -10, 8],
  [12, 88, 2, '#ffffff', 26, -8, 6],
]

/** The photo behind the top of the page: picture, shade and drifting dots. Purely decorative. */
export function Backdrop({ tall }: { tall: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden ${tall ? 'h-[80rem] sm:h-[max(100svh,56rem)]' : 'h-[28rem] sm:h-[32rem]'}`}>
      <div
        className="backdrop-photo absolute inset-0"
        style={{ backgroundImage: `url("${import.meta.env.BASE_URL}${heroImage}")`, backgroundPosition: heroFocus }}
      />
      <div className="backdrop-shade absolute inset-0" />
      {dots.map(([x, y, size, color, d, delay, dx], i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            background: color,
            opacity: 0.7,
            boxShadow: `0 0 ${size * 4}px ${color}`,
            ['--d' as string]: `${d}s`,
            ['--delay' as string]: `${delay}s`,
            ['--dx' as string]: `${dx}px`,
          }}
        />
      ))}
    </div>
  )
}
