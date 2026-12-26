import { en, expect, h1, pt, test, titles } from './site'

const PT_CHUNK = /\/assets\/pt-[^/]+\.js$/

test.describe('in Brazil', () => {
  test.use({ timezoneId: 'America/Manaus', locale: 'en-US' })
  test('the site opens in Portuguese, whatever the browser speaks', async ({ page }) => {
    await page.goto('')
    await expect(h1(page)).toHaveText(titles(pt).home)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })
  test('the choice of English is remembered, on every page, and wins over a link', async ({ page }) => {
    await page.goto('')
    await page.getByRole('button', { name: 'en', exact: true }).click()
    await expect(h1(page)).toHaveText(titles(en).home)
    await page.goto('native/')
    await expect(h1(page)).toHaveText(en.native.title)
    await page.goto('native/?lang=pt')
    await expect(h1(page)).toHaveText(en.native.title)
  })
})

test.describe('outside Brazil', () => {
  test.use({ timezoneId: 'Europe/Lisbon', locale: 'pt-PT' })
  test('the site opens in English and never fetches the Portuguese texts', async ({ page }) => {
    const scripts: string[] = []
    page.on('request', (r) => scripts.push(r.url()))
    await page.goto('')
    await expect(h1(page)).toHaveText(titles(en).home)
    await page.waitForLoadState('networkidle')
    expect(scripts.filter((url) => PT_CHUNK.test(url))).toEqual([])
  })
  test('the choice of Portuguese is remembered', async ({ page }) => {
    await page.goto('about/?lang=en')
    const button = page.getByRole('button', { name: 'pt', exact: true })
    await button.click()
    await expect(h1(page)).toHaveText(pt.about.title)
    await expect(button).toBeFocused()
    await expect(page).toHaveURL(/\/about\/$/)
    await page.reload()
    await expect(h1(page)).toHaveText(pt.about.title)
  })
  test('a link can ask for a language', async ({ page }) => {
    await page.goto('native/?lang=pt')
    await expect(h1(page)).toHaveText(pt.native.title)
  })
})

test('Portuguese that does not arrive shows an error, and a reload mends it', async ({ page }) => {
  await page.route(PT_CHUNK, (route) => route.abort())
  await page.goto('?lang=pt')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.unroute(PT_CHUNK)
  await page.getByRole('button', { name: /reload/i }).click()
  await expect(h1(page)).toHaveText(titles(pt).home)
})

test('moving through the pages and languages logs no errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && !m.location().url.includes('api.github.com') && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('')
  await page.getByRole('button', { name: 'pt', exact: true }).click()
  for (const id of ['changelog', 'native', 'about', 'contributors', 'home'] as const) {
    await page.getByRole('navigation', { name: 'Páginas' }).getByRole('link', { name: pt.meta.pages[id].nav }).click()
    await expect(h1(page)).toHaveText(titles(pt)[id])
  }
  expect(errors).toEqual([])
})
