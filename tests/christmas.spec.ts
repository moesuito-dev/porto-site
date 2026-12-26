import { expect, h1, pageIds, address, test } from './site'

const at = (day: string) => `${day}T12:00:00`

test('lights and snow are on every page until 6 January', async ({ page }) => {
  await page.clock.setFixedTime(new Date(at('2027-01-06')))
  for (const id of pageIds) {
    await page.goto(address(id))
    await expect(page.getByTestId('lights')).toBeAttached()
    await expect(page.getByTestId('snow')).toBeAttached()
  }
  await expect(page.getByRole('contentinfo')).toContainText('Happy holidays!')
})

for (const day of ['2027-01-07', '2027-06-15']) {
  test(`nothing of Christmas is left on ${day}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(at(day)))
    for (const id of pageIds) {
      await page.goto(address(id))
      await expect(h1(page)).toBeVisible()
      await expect(page.getByTestId('lights')).toHaveCount(0)
      await expect(page.getByTestId('snow')).toHaveCount(0)
      await expect(page.locator('.flake')).toHaveCount(0)
      await expect(page.getByText('Happy holidays!')).toHaveCount(0)
    }
  })
}

test('with reduced motion nothing falls or blinks', async ({ page }) => {
  await page.clock.setFixedTime(new Date(at('2026-12-25')))
  await page.goto('')
  await expect(page.getByTestId('lights')).toBeAttached()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})
