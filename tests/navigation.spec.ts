import { expect, test, type Page } from '@playwright/test'

const ADVANCED = 'The technical plan'
const RANKING = 'Contributor ranking'
const SIMPLE = 'A console game running natively on the PC, without pretending the PC is a console.'

async function open(page: Page, path = '?lang=en') {
  await page.goto(path)
}

test.describe('hash routing', () => {
  test('a section hash keeps Advanced and does not reset to Simple', async ({ page }) => {
    await open(page, '?lang=en#advanced')
    await expect(page.getByRole('heading', { level: 1, name: ADVANCED })).toBeVisible()

    await page.locator('nav a[href="#state"]').click()

    await expect(page).toHaveURL(/\?lang=en#state$/)
    await expect(page.getByRole('heading', { level: 1, name: ADVANCED })).toBeVisible()
    await expect(page.locator('#state')).toBeInViewport()
    await expect(page.getByRole('tab', { name: /Advanced/ })).toHaveAttribute('aria-selected', 'true')
  })

  test('a cold load on a section id opens Advanced and scrolls to it', async ({ page }) => {
    await open(page, '?lang=en#gates')

    await expect(page.getByRole('heading', { level: 1, name: ADVANCED })).toBeVisible()
    await expect(page.getByRole('tab', { name: /Advanced/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#gates')).toBeInViewport()
    await expect(page).toHaveURL(/\/porto-site\/\?lang=en#gates$/)
  })

  test('the skip link keeps Ranking and focuses the main landmark', async ({ page }) => {
    await open(page, '?lang=en#ranking')
    await expect(page.getByRole('heading', { level: 1, name: RANKING })).toBeVisible()

    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/#content$/)
    await expect(page.getByRole('heading', { level: 1, name: RANKING })).toBeVisible()
    await expect(page.locator('#content')).toBeFocused()
  })

  test('ArrowRight, Home and End move between tabs', async ({ page }) => {
    await open(page, '?lang=en')
    await expect(page.getByRole('heading', { level: 1, name: SIMPLE })).toBeVisible()

    await page.locator('#tab-simple').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: /Advanced/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { level: 1, name: ADVANCED })).toBeVisible()
    await expect(page).toHaveURL(/#advanced$/)

    await page.keyboard.press('End')
    await expect(page.getByRole('tab', { name: /Ranking/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { level: 1, name: RANKING })).toBeVisible()

    await page.keyboard.press('Home')
    await expect(page.getByRole('tab', { name: /Simple/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { level: 1, name: SIMPLE })).toBeVisible()
    await expect(page).toHaveURL(/\?lang=en$/)
  })

  test('an unknown hash keeps the current tab', async ({ page }) => {
    await open(page, '?lang=en')
    await expect(page.getByRole('heading', { level: 1, name: SIMPLE })).toBeVisible()

    await page.evaluate(() => { window.location.hash = '#somewhere' })

    await expect(page).toHaveURL(/\?lang=en#somewhere$/)
    await expect(page.getByRole('heading', { level: 1, name: SIMPLE })).toBeVisible()
  })

  test('switching tabs keeps the search string', async ({ page }) => {
    await open(page, '?lang=en')
    await page.getByRole('tab', { name: /Advanced/ }).click()
    await expect(page).toHaveURL(/\?lang=en#advanced$/)
    await page.getByRole('tab', { name: /Simple/ }).click()
    await expect(page).toHaveURL(/\?lang=en$/)
  })
})
