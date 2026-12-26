import { Fragment, createContext, useContext, type MouseEvent, type ReactNode } from 'react'
import { pathOf, type PageId } from '../routes'

const base = import.meta.env.BASE_URL

/** Goes to a page of the site without loading it again. */
export const Go = createContext<(page: PageId, hash?: string) => void>(() => {})

/** A link to a page of the site: a real address, so it also opens in a new tab and works when shared. */
export function PageLink({ to, hash = '', children, ...rest }: { to: PageId; hash?: string; children: ReactNode; className?: string; 'aria-label'?: string; 'aria-current'?: 'page' }) {
  const go = useContext(Go)
  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to, hash)
  }
  return <a href={pathOf(to, base) + hash} onClick={onClick} {...rest}>{children}</a>
}

export function Outside({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
}

/** Renders **bold**, `code` and, in the release notes, [links](https://...). */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^\s)]+\))/g).filter(Boolean)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Inline text={p.slice(2, -2)} /></strong>
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(p)
    if (link) return <Outside key={i} href={link[2]} className="link">{link[1]}</Outside>
    return <Fragment key={i}>{p}</Fragment>
  })
}

/** The top of every page but the home. */
export function PageHead({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="wrap pt-24 pb-10 sm:pt-32 sm:pb-14">
      <h1 className="enter max-w-4xl text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance text-white sm:text-[52px]">{title}</h1>
      <p className="enter enter-2 mt-5 max-w-[65ch] text-[17px] leading-relaxed text-ink-2 text-pretty">{lead}</p>
      {children}
    </header>
  )
}

export function Section({ id, title, intro, children, band = false }: { id?: string; title: string; intro?: string; children: ReactNode; band?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-16 py-16 sm:py-24 ${band ? 'bg-panel/70' : ''}`}>
      <div className="wrap">
        <h2 className="max-w-3xl text-[26px] leading-tight font-bold tracking-[-0.02em] text-balance text-ink sm:text-[36px]">{title}</h2>
        {intro && <p className="mt-4 max-w-[65ch] text-[17px] leading-relaxed text-ink-2 text-pretty"><Inline text={intro} /></p>}
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </section>
  )
}

/** Short points under thin rules: titles on the left, words on the right. */
export function Rows({ items }: { items: { title: string; text: string }[] }) {
  return (
    <dl className="border-t border-line">
      {items.map((it) => (
        <div key={it.title} className="grid gap-x-10 gap-y-1.5 border-b border-line py-5 md:grid-cols-[minmax(0,18rem)_1fr]">
          <dt className="text-[17px] font-semibold text-ink">{it.title}</dt>
          <dd className="max-w-[65ch] leading-relaxed text-ink-2 text-pretty"><Inline text={it.text} /></dd>
        </div>
      ))}
    </dl>
  )
}

/** The addresses of the parts of a long page. */
export function OnPage({ label, parts }: { label: string; parts: [string, string][] }) {
  return (
    <nav aria-label={label} className="enter enter-3 mt-8">
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {parts.map(([id, title]) => (
          <li key={id}><a href={`#${id}`} className="link inline-flex min-h-11 items-center text-[15px] sm:min-h-8">{title}</a></li>
        ))}
      </ul>
    </nav>
  )
}

const paths = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  minus: 'M6 12h12',
  plus: 'M12 6v12M6 12h12',
}
/** Small line icons (our own drawings), sized by the parent's font size. */
export function Icon({ name, className = 'size-4' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
