import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 320, height: 800 } })

test('320px: no horizontal page overflow and every tab still works', async ({ page }) => {
  await page.goto('?lang=en')

  const widths: number[] = []
  const measure = async () => {
    await expect(page.getByRole('tabpanel')).toBeVisible()
    widths.push(await page.evaluate(() => document.documentElement.scrollWidth))
  }

  await measure()
  await page.getByRole('tab', { name: /Advanced/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'The technical plan' })).toBeVisible()
  await measure()
  await page.getByRole('tab', { name: /Ranking/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Contributor ranking' })).toBeVisible()
  await measure()

  expect(widths.every((width) => width <= 320), `page widths: ${widths.join(', ')}`).toBe(true)
})

test('360px: the header stays on one row', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('?lang=en')

  const layout = await page.evaluate(() => {
    const header = document.querySelector('header')!
    const tabs = header.querySelector('[role="tablist"]')!.getBoundingClientRect()
    const language = header.querySelector('[role="group"]')!.getBoundingClientRect()
    return {
      headerHeight: header.getBoundingClientRect().height,
      sameRow: language.top < tabs.bottom && language.bottom > tabs.top,
      scrollWidth: document.documentElement.scrollWidth,
    }
  })

  expect(layout.headerHeight).toBeLessThanOrEqual(70)
  expect(layout.sameRow).toBe(true)
  expect(layout.scrollWidth).toBeLessThanOrEqual(360)
})

test('320px: the language toggle updates the document language', async ({ page }) => {
  await page.goto('?lang=en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')

  await page.getByRole('button', { name: 'pt', exact: true }).click()

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page).toHaveURL(/[?&]lang=pt/)
  await expect(page.getByRole('tab', { name: /Simples/ })).toHaveAttribute('aria-selected', 'true')

  // The longest Portuguese state labels must not widen the task list past 320px either.
  await page.getByRole('tab', { name: /Avançado/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'O plano técnico' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
