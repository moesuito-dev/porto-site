import { expect, test, type Page } from '@playwright/test'

// Vite names the dynamic imports after their modules.
const PT_CHUNK = /\/assets\/pt-[^/]+\.js$/
const ADVANCED_CHUNK = /\/assets\/Advanced-[^/]+\.js$/

const EN = {
  hero: 'A console game running natively on the PC, without pretending the PC is a console.',
  advanced: 'The technical plan',
  ranking: 'Contributor ranking',
  tabs: [/Simple/, /Advanced/, /Ranking/] as const,
}
const PT = {
  hero: 'Um jogo de console rodando nativo no PC, sem fingir que o PC é um console.',
  advanced: 'O plano técnico',
  ranking: 'Ranking de contribuidores',
  tabs: [/Simples/, /Avançado/, /Ranking/] as const,
}

async function openEn(page: Page) {
  await page.goto('?lang=en')
  await expect(page.getByRole('heading', { level: 1, name: EN.hero })).toBeVisible()
}

async function expectTabs(page: Page, labels: ReadonlyArray<RegExp>, headings: { simple: string; advanced: string; ranking: string }) {
  const tabs = page.getByRole('tab')
  await expect(tabs).toHaveCount(3)

  for (const [index, label] of labels.entries()) {
    await expect(tabs.nth(index)).toHaveAccessibleName(label)
  }

  // Simple is the landing tab; walk to the other two and back.
  await expect(page.getByRole('heading', { level: 1, name: headings.simple })).toBeVisible()
  await page.getByRole('tab', { name: labels[1] }).click()
  await expect(page.getByRole('heading', { level: 1, name: headings.advanced })).toBeVisible()
  await page.getByRole('tab', { name: labels[2] }).click()
  await expect(page.getByRole('heading', { level: 1, name: headings.ranking })).toBeVisible()
  await page.getByRole('tab', { name: labels[0] }).click()
  await expect(page.getByRole('heading', { level: 1, name: headings.simple })).toBeVisible()
}

test.describe('lazy Portuguese content', () => {
  test('an English visit never requests the PT chunk', async ({ page }) => {
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })

    await openEn(page)
    await page.waitForLoadState('networkidle')
    // Past the idle prefetch timer: only the Advanced/Ranking tab chunks may warm up.
    await page.waitForTimeout(2500)

    expect(scripts.filter((url) => PT_CHUNK.test(url))).toEqual([])
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    // And the Portuguese text is really absent from the loaded document.
    await expect(page.getByText(PT.hero)).toHaveCount(0)
  })

  test('selecting PT loads the separate chunk and renders Portuguese', async ({ page }) => {
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })

    await openEn(page)
    expect(scripts.filter((url) => PT_CHUNK.test(url))).toEqual([])

    // Switching language must not reset the tab router: start on Advanced.
    await page.getByRole('tab', { name: EN.tabs[1] }).click()
    await expect(page.getByRole('heading', { level: 1, name: EN.advanced })).toBeVisible()

    const ptButton = page.getByRole('button', { name: 'pt', exact: true })
    await ptButton.click()

    await expect(page.getByRole('heading', { level: 1, name: PT.advanced })).toBeVisible()
    expect(scripts.some((url) => PT_CHUNK.test(url))).toBe(true)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByRole('tab', { name: PT.tabs[1] })).toHaveAttribute('aria-selected', 'true')
    await expect(ptButton).toBeFocused()
  })

  test('a cold PT visit shows an accessible fallback and never flashes English', async ({ page }) => {
    // Hold the PT chunk long enough to observe the Suspense fallback.
    await page.route(PT_CHUNK, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500))
      await route.continue()
    })
    await page.addInitScript(() => {
      const state = { englishSeen: false }
      ;(window as unknown as { __lazyPtProbe: typeof state }).__lazyPtProbe = state
      const english = 'A console game running natively on the PC'
      new MutationObserver(() => {
        if (document.body?.textContent?.includes(english)) state.englishSeen = true
      }).observe(document, { subtree: true, childList: true, characterData: true })
    })

    await page.goto('?lang=pt')

    const fallback = page.getByRole('status')
    await expect(fallback).toBeVisible()
    await expect(fallback).toHaveAttribute('aria-busy', 'true')
    await expect(fallback).toContainText('Carregando')

    await expect(page.getByRole('heading', { level: 1, name: PT.hero })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')

    const englishSeen = await page.evaluate(() => (window as unknown as { __lazyPtProbe: { englishSeen: boolean } }).__lazyPtProbe.englishSeen)
    expect(englishSeen).toBe(false)
  })

  test('all three tabs work in English and in Portuguese', async ({ page }) => {
    await openEn(page)
    await expectTabs(page, EN.tabs, { simple: EN.hero, advanced: EN.advanced, ranking: EN.ranking })

    await page.getByRole('button', { name: 'pt', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.hero })).toBeVisible()
    await expectTabs(page, PT.tabs, { simple: PT.hero, advanced: PT.advanced, ranking: PT.ranking })

    await page.getByRole('button', { name: 'en', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: EN.hero })).toBeVisible()
    await expectTabs(page, EN.tabs, { simple: EN.hero, advanced: EN.advanced, ranking: EN.ranking })
  })

  test('switching language and tabs logs no errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(String(error)))

    await openEn(page)
    await page.getByRole('button', { name: 'pt', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.hero })).toBeVisible()

    await page.getByRole('tab', { name: PT.tabs[1] }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.advanced })).toBeVisible()
    await page.getByRole('tab', { name: PT.tabs[2] }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.ranking })).toBeVisible()
    await page.getByRole('tab', { name: PT.tabs[0] }).click()

    await page.getByRole('button', { name: 'en', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: EN.hero })).toBeVisible()

    expect(errors).toEqual([])
  })

  test('a failed PT warm-up does not poison the later click', async ({ page }) => {
    await page.route(PT_CHUNK, (route) => route.abort())
    await page.goto('?lang=en')

    const warmup = page.waitForRequest(PT_CHUNK)
    await page.getByRole('button', { name: 'pt', exact: true }).hover()
    await warmup
    await page.waitForTimeout(100)
    await page.unroute(PT_CHUNK)

    await page.getByRole('button', { name: 'pt', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.hero })).toBeVisible()
  })

  test('a failed PT chunk shows an error and recovers on reload', async ({ page }) => {
    await page.route(PT_CHUNK, (route) => route.abort())
    await page.goto('?lang=pt')

    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('button', { name: /reload/i })).toBeVisible()

    await page.unroute(PT_CHUNK)
    await page.getByRole('button', { name: /reload/i }).click()
    await expect(page.getByRole('heading', { level: 1, name: PT.hero })).toBeVisible()
  })

  test('a failed Advanced chunk shows an error and recovers on reload', async ({ page }) => {
    await page.route(ADVANCED_CHUNK, (route) => route.abort())
    await page.goto('?lang=en')
    await page.getByRole('tab', { name: EN.tabs[1] }).click()

    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('button', { name: /reload/i })).toBeVisible()

    await page.unroute(ADVANCED_CHUNK)
    await page.getByRole('button', { name: /reload/i }).click()
    await expect(page.getByRole('heading', { level: 1, name: EN.advanced })).toBeVisible()
  })
})
