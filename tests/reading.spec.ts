import AxeBuilder from '@axe-core/playwright'
import { address, expect, h1, pageIds, test } from './site'

for (const [name, width, height] of [['desktop', 1280, 900], ['phone', 390, 844]] as const) {
  for (const id of pageIds) {
    test(`${id} on a ${name} has no serious accessibility faults`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(address(id))
      await expect(h1(page)).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([])
    })
  }
}

for (const lang of ['pt', 'en']) {
  test(`320px: no page is wider than the screen (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    for (const id of pageIds) {
      await page.goto(`${address(id)}?lang=${lang}`)
      await expect(h1(page)).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320)
    }
  })
}

test('on a phone the menu opens, goes to a page and closes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('')
  const button = page.getByRole('button', { name: 'Menu' })
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'About' }).click()
  await expect(h1(page)).toHaveText('About Porto')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().height)).toBeLessThanOrEqual(70)
})

test('the Portuguese pages have no em dash', async ({ page }) => {
  for (const id of pageIds.filter((p) => p !== 'changelog')) {
    await page.goto(`${address(id)}?lang=pt`)
    await expect(h1(page)).toBeVisible()
    expect(await page.locator('body').innerText()).not.toContain('—')
  }
})
