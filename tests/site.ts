import { readFileSync } from 'node:fs'
import { test as base, expect, type Page } from '@playwright/test'
import { en } from '../src/content/en'
import { pt } from '../src/content/pt'
import { pageIds, type PageId } from '../src/routes'

export { en, expect, pageIds, pt }
export const releasesPage = 'https://github.com/moesuito-dev/porto-releases/releases'
export const snapshot = JSON.parse(readFileSync(new URL('../src/content/releases/newest.json', import.meta.url), 'utf8')) as { version: string; installer: { url: string } }

/** GitHub never answers in the tests, unless a test says what it answers. */
export const answer = (page: Page, body: unknown, status = 200) =>
  page.route('https://api.github.com/**', (route) => route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } }))
export const test = base.extend({
  page: async ({ page }, use) => {
    await answer(page, { message: 'rate limited' }, 403)
    await use(page)
  },
})

export const address = (id: PageId) => (id === 'home' ? '' : `${id}/`)
export const h1 = (page: Page) => page.getByRole('heading', { level: 1 })
export const titles = (c: typeof en): Record<PageId, string> => ({
  home: c.home.title.join(' '), changelog: c.changelog.title, native: c.native.title, about: c.about.title, contributors: c.ranking.title,
})
