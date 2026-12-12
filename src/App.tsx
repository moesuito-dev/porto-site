import { Suspense, lazy, startTransition, use, useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { en, lastMerge, links, syncedAt } from './content'
import type { Content, Lang } from './content/types'
import { initialTab, isAdvancedSectionId, tabFromHash, tabIds, type Tab } from './content/sections'
import { Simple } from './components/Simple'
import { LoadErrorBoundary } from './components/LoadError'
import { Icon, Inline } from './components/ui'
import { releasesPage } from './release'
import { Backdrop } from './components/Backdrop'

// Loaders are shared so the idle prefetch warms exactly the chunks `lazy` wants.
const loadAdvanced = () => import('./components/Advanced').then((m) => ({ default: m.Advanced }))
const loadRanking = () => import('./components/Ranking').then((m) => ({ default: m.Ranking }))
const Advanced = lazy(loadAdvanced)
const Ranking = lazy(loadRanking)

// English is part of the entry chunk. Portuguese is fetched only when it is
// actually selected (or warmed by a hover/focus on the PT toggle), so an English
// visit never downloads the Portuguese corpus. The module-level promise dedupes
// both React StrictMode's double render and repeated language switches.
let ptPromise: Promise<{ pt: Content }> | undefined
const loadPt = () => (ptPromise ??= import('./content/pt'))
const resetPt = () => {
  ptPromise = undefined
}

function useContent(lang: Lang): Content {
  // `use` is allowed to be conditional: it suspends the nearest boundary only
  // when Portuguese was never loaded, and returns synchronously afterwards.
  return lang === 'pt' ? use(loadPt()).pt : en
}

// Fallback shown while the PT chunk is in flight. Only a Portuguese cold load
// suspends (EN is eager), so this never replaces an English page. The top bar,
// header and footer keep their shape so the layout does not jump when the
// content lands, and the status region is announced politely.
function AppFallback() {
  return (
    <>
      <div className="border-b border-line-soft bg-panel/60 text-xs text-muted">
        <div className="wrap flex items-center py-2">
          <span aria-hidden className="h-4 w-40 animate-pulse rounded bg-line/70 motion-reduce:animate-none" />
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-void/60 backdrop-blur-xl">
        <div className="wrap flex h-16 items-center gap-2 sm:gap-6">
          <span className="flex items-center gap-2.5 font-semibold tracking-tight text-ink">
            <img src={`${import.meta.env.BASE_URL}brand/porto-logo.png`} alt="" width={600} height={359} className="h-8 w-auto sm:h-9" />
          </span>
          <span aria-hidden className="flex rounded-xl border border-line bg-panel p-1">
            <span className="h-7 w-16 animate-pulse rounded-lg bg-line/70 motion-reduce:animate-none sm:w-28" />
            <span className="ml-1 h-7 w-16 animate-pulse rounded-lg bg-line/40 motion-reduce:animate-none sm:w-28" />
            <span className="ml-1 h-7 w-16 animate-pulse rounded-lg bg-line/40 motion-reduce:animate-none sm:w-28" />
          </span>
        </div>
      </header>

      <main id="content" className="wrap flex min-h-[50vh] items-center justify-center py-20">
        <div role="status" aria-live="polite" aria-busy="true" className="flex items-center gap-3 text-sm text-muted">
          <span aria-hidden className="size-6 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none" />
          <span>Carregando…</span>
        </div>
      </main>

      <footer className="relative mt-10 border-t border-white/10 bg-void/60">
        <div className="wrap grid gap-6 py-10 text-sm text-muted md:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3">
            <span className="flex items-center gap-2 font-semibold text-ink">
              <img src={`${import.meta.env.BASE_URL}brand/porto-logo.png`} alt="Porto" width={600} height={359} loading="lazy" className="h-12 w-auto" />
            </span>
            <span aria-hidden className="block h-4 w-full max-w-xl animate-pulse rounded bg-line/40 motion-reduce:animate-none" />
            <span aria-hidden className="block h-4 w-2/3 max-w-md animate-pulse rounded bg-line/30 motion-reduce:animate-none" />
          </div>
        </div>
      </footer>
    </>
  )
}

function initialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (q === 'pt' || q === 'en') return q
  try {
    const saved = window.localStorage.getItem('porto-lang')
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    /* storage can be blocked; fall through */
  }
  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}
function formatDate(iso: string, lang: Lang) {
  // Date-only values (YYYY-MM-DD) are pinned to noon UTC so no time zone shifts the day.
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00Z`) : new Date(iso)
  return d.toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}
function formatDateTime(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso))
}

function TabFallback({ lang }: { lang: Lang }) {
  // Small fixed-height skeleton: no large shift when the real tab paints.
  return (
    <div role="status" aria-busy="true" aria-label={lang === 'pt' ? 'Carregando…' : 'Loading…'} className="wrap flex min-h-[50vh] items-center justify-center py-20">
      <span aria-hidden className="size-6 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none" />
    </div>
  )
}

export default function App() {
  // The Suspense boundary lives inside App so `main.tsx` keeps a plain render
  // root; it only catches the PT content promise.
  return (
    <LoadErrorBoundary>
      <Suspense fallback={<AppFallback />}>
        <Page />
      </Suspense>
    </LoadErrorBoundary>
  )
}

function Page() {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [lang, setLang] = useState<Lang>(initialLang)
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ simple: null, advanced: null, ranking: null })
  const c = useContent(lang)

  // Warm PT when the pointer or keyboard focus reaches the PT toggle: the first
  // real toggle is then instant, while an untouched EN page requests nothing.
  const warmPt = useCallback(() => {
    // A failed warm-up must not poison the click: forget it so the real
    // selection starts a fresh request.
    if (lang !== 'pt') void loadPt().catch(resetPt)
  }, [lang])

  // A cold load on a section id (#state, #gates, ...) must render Advanced before scrolling:
  // the browser's own anchor scroll happens before React has rendered the section.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (tab !== 'advanced' || !isAdvancedSectionId(id)) return
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [tab])

  useEffect(() => {
    const onHash = () => {
      const next = tabFromHash()
      if (next) setTab(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Warm Advanced and Ranking once the page is idle, so the first tab click does
  // not wait on the network. Deliberately delayed: the initial view must not
  // compete with it.
  useEffect(() => {
    let idleId: number | undefined
    let timerId: number | undefined
    let cancelled = false
    const prefetch = () => {
      if (cancelled) return
      // A failed warm-up is harmless: `lazy` retries the import on click.
      void loadAdvanced().catch(() => {})
      void loadRanking().catch(() => {})
    }
    timerId = window.setTimeout(() => {
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(prefetch, { timeout: 2000 })
      } else {
        prefetch()
      }
    }, 1500)
    return () => {
      cancelled = true
      if (timerId !== undefined) window.clearTimeout(timerId)
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    document.title = c.meta.htmlTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', c.meta.description)
    try {
      window.localStorage.setItem('porto-lang', lang)
    } catch {
      /* ignore */
    }
  }, [lang, c])

  const select = useCallback((next: Tab, focus = false) => {
    setTab(next)
    // Keep the query string (?lang=...) so a tab switch does not drop the language.
    const base = window.location.pathname + window.location.search
    const url = next === 'simple' ? base : `${base}#${next}`
    window.history.replaceState(null, '', url)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (focus) refs.current[next]?.focus()
  }, [])

  const selectLang = useCallback((next: Lang) => {
    // Keep the current page interactive until the PT chunk is ready, so the
    // focused toggle is not unmounted by the Suspense fallback.
    startTransition(() => setLang(next))
    // Write the language into the URL so a copied link keeps it; localStorage stays the default.
    const url = new URL(window.location.href)
    url.searchParams.set('lang', next)
    window.history.replaceState(null, '', url)
  }, [])

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const idx = tabIds.indexOf(tab)
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? tabIds.length - 1 : (idx + (e.key === 'ArrowRight' ? 1 : tabIds.length - 1)) % tabIds.length
    select(tabIds[next], true)
  }

  return (
    <div className="relative isolate">
      <a href="#content" className="sr-only z-50 rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {c.meta.skip}
      </a>

      <Backdrop tall={tab === 'simple'} />

      <div className="text-xs text-muted">
        <div className="wrap flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-2 text-center sm:justify-between sm:text-left">
          <p>
            {c.meta.updated} <time dateTime={syncedAt} className="font-medium text-ink-2">{formatDate(syncedAt, lang)}</time>
          </p>
          {lastMerge && (
            <p>
              {c.meta.lastMerge}{' '}
              <time dateTime={lastMerge.at} className="font-medium text-ink-2">{formatDateTime(lastMerge.at, lang)}</time>{' · '}
              {/* Not a link: the repositories are private, so a visitor would only get a 404. */}
              <span className="font-medium text-ink-2">
                {lastMerge.repo.split('/')[1]}#{lastMerge.number}
              </span>
            </p>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-void/60 backdrop-blur-xl backdrop-saturate-150">
        <div className="wrap flex min-h-14 flex-wrap items-center gap-x-1.5 gap-y-2 py-2 min-[360px]:flex-nowrap sm:gap-x-4">
          <a href="./" aria-label={c.meta.home} onClick={(e) => { e.preventDefault(); select('simple') }} className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-ink">
            <img src={`${import.meta.env.BASE_URL}brand/porto-logo.png`} alt="" width={600} height={359} className="h-8 w-auto sm:h-9" />
          </a>

          <div className="flex min-w-0 flex-1 justify-center">
          <div role="tablist" aria-label={c.meta.tabsLabel} className="flex rounded-full p-0.5 sm:p-1">
            {tabIds.map((id) => (
              <button
                key={id}
                ref={(el) => { refs.current[id] = el }}
                role="tab"
                type="button"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls="panel"
                tabIndex={tab === id ? 0 : -1}
                onClick={() => select(id)}
                onKeyDown={onKey}
                className={`inline-flex min-h-11 items-center rounded-full px-2.5 text-[13px] font-medium transition sm:min-h-9 sm:px-4 sm:text-sm ${tab === id ? 'bg-white/12 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]' : 'text-muted hover:text-white'}`}
              >
                {c.meta.tabs[id].label}
                <span className="ml-1.5 hidden text-xs font-normal text-muted xl:inline">· {c.meta.tabs[id].hint}</span>
              </button>
            ))}
          </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
          <div className="glass flex rounded-full p-0.5 shadow-none" role="group" aria-label={c.meta.language}>
            {(['pt', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => selectLang(l)}
                onPointerEnter={l === 'pt' ? warmPt : undefined}
                onFocus={l === 'pt' ? warmPt : undefined}
                className={`inline-flex min-h-11 min-w-9 items-center justify-center rounded-full px-2 text-[11px] leading-4 font-semibold uppercase transition sm:min-h-8 sm:px-2.5 sm:text-xs ${lang === l ? 'bg-white/15 text-white' : 'text-muted hover:text-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
          {([
            ['download', releasesPage, c.simple.download.github, 'download'],
            ['discord', links.discord, c.meta.discord, 'chat'],
            ['youtube', links.youtube, c.meta.youtube, 'play'],
            ['prd', links.prd, c.meta.prd, 'doc'],
          ] as const).map(([key, href, label, icon]) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="glass hidden size-9 items-center justify-center rounded-full text-ink-2 shadow-none transition hover:text-white md:flex"
            >
              <Icon name={icon} />
            </a>
          ))}
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1}>
        <div role="tabpanel" id="panel" aria-labelledby={`tab-${tab}`} tabIndex={-1}>
          <Suspense fallback={<TabFallback lang={lang} />}>
            {tab === 'simple' ? (
              <Simple c={c} lang={lang} onAdvanced={() => select('advanced')} />
            ) : tab === 'advanced' ? (
              <Advanced c={c} />
            ) : (
              <Ranking c={c} lang={lang} />
            )}
          </Suspense>
        </div>
      </main>

      <footer className="relative mt-10 border-t border-white/10 bg-void/60">
        <div className="wrap grid gap-6 py-10 text-sm text-muted md:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <img src={`${import.meta.env.BASE_URL}brand/porto-logo.png`} alt="Porto" width={600} height={359} loading="lazy" className="h-12 w-auto" />
            </p>
            <p className="max-w-xl leading-relaxed">{c.meta.footer}</p>
            <p className="max-w-xl leading-relaxed"><Inline text={c.meta.disclaimer} /></p>
          </div>
          <div className="flex flex-col md:items-start">
            <a href={releasesPage} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink md:min-h-8">{c.simple.download.github} ↗</a>
            <a href={links.discord} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink md:min-h-8">{c.meta.discord} ↗</a>
            <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink md:min-h-8">{c.meta.youtube} ↗</a>
            <a href={links.prd} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink md:min-h-8">{c.meta.prd} ↗</a>
            <p className="text-xs">GPL-3.0 · {formatDate(syncedAt, lang)}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
