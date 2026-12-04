import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const tabs = [
  { name: 'simple', hash: '' },
  { name: 'advanced', hash: '#advanced' },
  { name: 'ranking', hash: '#ranking' },
] as const

const widths = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const

for (const viewport of widths) {
  for (const tab of tabs) {
    test(`${tab.name} at ${viewport.width}px has no serious accessibility violations`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.goto(`?lang=en${tab.hash}`)
      await expect(page.getByRole('tabpanel')).toBeVisible()

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()

      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(
        serious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) })),
        JSON.stringify(serious, null, 2),
      ).toEqual([])
    })
  }
}

test('gate pills expose their state to screen readers', async ({ page }) => {
  await page.goto('?lang=en')
  const pill = page.locator('span[title^="G1 ·"]').first()
  await expect(pill).toBeVisible()
  await expect(pill).toHaveAccessibleName(/^G1 · .+: (green|red|at risk|in progress|not started)$/i)
})

