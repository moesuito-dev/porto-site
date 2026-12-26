import { Suspense, lazy, startTransition, use, useCallback, useEffect, useRef, useState } from 'react'
import { en, links } from './content'
import type { Content } from './content/types'
import { firstLanguage, rememberLanguage, type Lang } from './language'
import { pageAt, pageIds, pageOfOldLink, pathOf, type PageId } from './routes'
import { isChristmas } from './season'
import { releasesPage, useNewest } from './release'
import { Backdrop, Lights } from './components/Backdrop'
import { LoadErrorBoundary } from './components/LoadError'
import { Go, Icon, Inline, Outside, PageLink } from './components/ui'
import { Home } from './pages/Home'

const Changelog = lazy(() => import('./pages/Changelog'))
const Native = lazy(() => import('./pages/Native'))
const About = lazy(() => import('./pages/About'))
const Contributors = lazy(() => import('./pages/Contributors'))

const base = import.meta.env.BASE_URL

// English is part of the entry chunk. Portuguese is fetched only when it is selected (or warmed by a hover or
// focus on its button), so an English visit never downloads it. One promise serves every render.
let ptPromise: Promise<{ pt: Content }> | undefined
const loadPt = () => (ptPromise ??= import('./content/pt'))
const forgetPt = () => {
  ptPromise = undefined
}
const useContent = (lang: Lang): Content => (lang === 'pt' ? use(loadPt()).pt : en)

/** Which page the address asks for; links to the tabs of the old one-page site still work. */
function pageNow(): PageId | null {
  const page = pageAt(window.location.pathname, base)
  const old = page === 'home' ? pageOfOldLink(window.location.hash) : null
  if (old) window.history.replaceState(null, '', pathOf(old, base))
  return old ?? page
}

export default function App() {
  return (
    <LoadErrorBoundary>
      <Suspense fallback={<Loading text="Carregando…" />}>
        <Site />
      </Suspense>
    </LoadErrorBoundary>
  )
}

function Loading({ text }: { text: string }) {
  return (
    <div role="status" aria-busy="true" className="wrap flex min-h-svh items-center justify-center gap-3 text-ink-2">
      <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-line border-t-accent" />
      {text}
    </div>
  )
}

function Site() {
  const [page, setPage] = useState(pageNow)
  const [lang, setLang] = useState(firstLanguage)
  const [christmas] = useState(() => isChristmas())
  const main = useRef<HTMLElement>(null)
  const c = useContent(lang)

  useEffect(() => {
    const onBack = () => setPage(pageNow())
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  const go = useCallback((next: PageId, hash = '') => {
    // A link that asked for a language (?lang=) goes on asking for it.
    window.history.pushState(null, '', pathOf(next, base) + window.location.search + hash)
    // The page on screen stays until the next one is ready.
    startTransition(() => setPage(next))
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [])

  // A shared link to a part of a page: the part exists only once the page is drawn.
  const drawn = useCallback(() => {
    const id = window.location.hash.slice(1)
    if (id && id !== 'content') document.getElementById(id)?.scrollIntoView()
  }, [])

  const { title, description } = page ? c.meta.pages[page] : { title: `${c.meta.notFound.title} · Porto`, description: c.meta.notFound.text }
  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [lang, title, description])

  const choose = useCallback((next: Lang) => {
    rememberLanguage(next)
    // A link's ?lang= has done its work: the visitor has chosen now.
    const url = new URL(window.location.href)
    url.searchParams.delete('lang')
    window.history.replaceState(null, '', url)
    // Keeps the page on screen, and the focus on the button, until the texts are here.
    startTransition(() => setLang(next))
  }, [])

  return (
    <Go value={go}>
      <div className="relative isolate flex min-h-svh flex-col">
        <a href="#content" className="sr-only z-50 rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">{c.meta.skip}</a>
        <Backdrop tall={page === 'home'} christmas={christmas} />
        {christmas && <div className="absolute inset-x-0 top-0 -z-[1] h-28 overflow-hidden"><Lights /></div>}
        <Header c={c} lang={lang} page={page} onLang={choose} />
        <main id="content" ref={main} tabIndex={-1} className="flex-1 outline-none">
          <Suspense fallback={<Loading text={c.meta.loading} />}>
            <Drawn key={page} then={drawn}>
              {page === 'home' && <Home c={c} lang={lang} christmas={christmas} />}
              {page === 'changelog' && <Changelog c={c} lang={lang} />}
              {page === 'native' && <Native c={c} lang={lang} />}
              {page === 'about' && <About c={c} />}
              {page === 'contributors' && <Contributors c={c} lang={lang} />}
              {page === null && <NotFound c={c} />}
            </Drawn>
          </Suspense>
        </main>
        <Footer c={c} christmas={christmas} />
      </div>
    </Go>
  )
}

/** Runs `then` when the page inside is really on screen, after any wait for its code. */
function Drawn({ then, children }: { then: () => void; children: React.ReactNode }) {
  useEffect(then, [then])
  return children
}

function NotFound({ c }: { c: Content }) {
  const t = c.meta.notFound
  return (
    <div className="wrap flex min-h-[70svh] flex-col items-start justify-center gap-5">
      <h1 className="text-[34px] font-extrabold tracking-[-0.03em] text-white sm:text-[52px]">{t.title}</h1>
      <p className="text-[17px] text-ink-2">{t.text}</p>
      <PageLink to="home" className="btn-primary">{t.back}</PageLink>
    </div>
  )
}

function Header({ c, lang, page, onLang }: { c: Content; lang: Lang; page: PageId | null; onLang: (lang: Lang) => void }) {
  const [open, setOpen] = useState(false)
  const newest = useNewest()
  useEffect(() => setOpen(false), [page])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  // A failed warm-up must not poison the click: forget it, and the click asks again.
  const warm = () => void (lang !== 'pt' && loadPt().catch(forgetPt))
  const pages = (className: string, current: string) =>
    pageIds.map((id) => (
      <li key={id}>
        <PageLink to={id} aria-current={page === id ? 'page' : undefined} className={`${className} ${page === id ? current : ''}`}>{c.meta.pages[id].nav}</PageLink>
      </li>
    ))
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-void/85 backdrop-blur-lg">
      <div className="wrap flex h-16 items-center gap-4">
        <PageLink to="home" aria-label={c.meta.home} className="flex h-11 shrink-0 items-center">
          <img src={`${base}brand/porto-logo.png`} alt="" width={600} height={359} className="h-10 w-auto" />
        </PageLink>
        <nav aria-label={c.meta.pagesLabel} className="hidden flex-1 md:block">
          <ul className="flex lg:ml-4">{pages('nav-link', 'nav-here')}</ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex" role="group" aria-label={c.meta.language}>
            {(['pt', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => onLang(l)}
                onPointerEnter={l === 'pt' ? warm : undefined}
                onFocus={l === 'pt' ? warm : undefined}
                className={`inline-flex size-11 items-center justify-center rounded-full text-[13px] font-semibold uppercase transition-colors sm:size-10 ${lang === l ? 'bg-white/15 text-white' : 'text-ink-2 hover:text-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <a href={newest.installer?.url ?? releasesPage} className="btn-primary hidden lg:inline-flex">{c.home.download}</a>
          <button type="button" aria-expanded={open} aria-controls="menu" aria-label={c.meta.menu} onClick={() => setOpen(!open)} className="inline-flex size-11 items-center justify-center rounded-full text-white md:hidden">
            <Icon name={open ? 'close' : 'menu'} className="size-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label={c.meta.pagesLabel} className="border-t border-white/10 md:hidden">
          <ul className="wrap py-2">{pages('flex min-h-12 items-center text-[17px] font-medium text-ink-2', 'text-white!')}</ul>
        </nav>
      )}
    </header>
  )
}

function Footer({ c, christmas }: { c: Content; christmas: boolean }) {
  const out: [string, string][] = [[links.discord, c.meta.discord], [links.youtube, c.meta.youtube], [releasesPage, c.meta.github]]
  return (
    <footer className="mt-10 border-t border-line bg-panel/70">
      <div className="wrap grid gap-10 py-12 text-[15px] leading-relaxed text-muted md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div className="max-w-[58ch] space-y-3">
          <p>{c.meta.footer} {c.meta.credits}</p>
          <p><Inline text={c.meta.disclaimer} /></p>
          {christmas && <p className="font-medium text-ink">{c.meta.greeting}</p>}
        </div>
        <ul>
          {pageIds.map((id) => (
            <li key={id}><PageLink to={id} className="inline-flex min-h-11 items-center text-ink-2 hover:text-white md:min-h-8">{c.meta.pages[id].nav}</PageLink></li>
          ))}
        </ul>
        <ul>
          {out.map(([href, label]) => (
            <li key={href}><Outside href={href} className="inline-flex min-h-11 items-center text-ink-2 hover:text-white md:min-h-8">{label}</Outside></li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
