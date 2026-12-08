// The Advanced page is one long page; its section ids are also valid hashes.
// App and Advanced both import this list so a new section cannot drift from the router.
export const advancedSectionIds = [
  'state',
  'base',
  'approach',
  'architecture',
  'memory',
  'rt',
  'work',
  'gates',
  'path',
  'tasks',
  'effort',
  'decisions',
  'contribute',
] as const

export type AdvancedSectionId = (typeof advancedSectionIds)[number]

export function isAdvancedSectionId(id: string): id is AdvancedSectionId {
  return (advancedSectionIds as readonly string[]).includes(id)
}

export type Tab = 'simple' | 'advanced' | 'ranking'
export const tabIds: Tab[] = ['simple', 'advanced', 'ranking']

/** Only these hashes switch tab; every other hash keeps the current tab. */
export function tabFromHash(hash = window.location.hash): Tab | null {
  const h = hash.startsWith('#') ? hash : `#${hash}`
  if (h === '#advanced' || h === '#avancado') return 'advanced'
  if (h === '#ranking') return 'ranking'
  return null
}

/** Cold load: a tab hash wins; a known Advanced section id opens Advanced. */
export function initialTab(): Tab {
  return tabFromHash() ?? (isAdvancedSectionId(window.location.hash.slice(1)) ? 'advanced' : 'simple')
}
