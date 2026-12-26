// Every page has an address of its own: a folder with an index.html, written at build time by the plugin
// `pages` in vite.config.ts, because GitHub Pages serves files and nothing else.
export const pageIds = ['home', 'changelog', 'native', 'about', 'contributors'] as const
export type PageId = (typeof pageIds)[number]

/** The address of a page, from the site's base (`/porto-site/` on GitHub Pages). */
export const pathOf = (page: PageId, base: string) => (page === 'home' ? base : `${base}${page}/`)

/** The page at an address; null when there is none. */
export function pageAt(pathname: string, base: string): PageId | null {
  const rest = `${pathname}/`.startsWith(base) ? `${pathname}/`.slice(base.length).replace(/(^|\/)index\.html\/$/, '').replace(/\/+$/, '') : null
  return rest === '' ? 'home' : (pageIds.find((id) => id !== 'home' && id === rest) ?? null)
}

// The site used to be one page with tabs. Links to them are still out there.
const OLD: Record<string, PageId> = { advanced: 'about', avancado: 'about', ranking: 'contributors', tasks: 'about', gates: 'about', state: 'about', architecture: 'about', memory: 'about', contribute: 'contributors' }
export const pageOfOldLink = (hash: string): PageId | null => (Object.hasOwn(OLD, hash.slice(1)) ? OLD[hash.slice(1)] : null)
