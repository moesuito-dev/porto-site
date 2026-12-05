import { expect, test } from '@playwright/test'

test('task filter chips are pressed buttons in two distinctly labelled groups', async ({ page }) => {
  await page.goto('?lang=en#advanced')

  const tracks = page.getByRole('group', { name: 'Filter by track' })
  const states = page.getByRole('group', { name: 'Filter by state' })
  await expect(tracks).toBeVisible()
  await expect(states).toBeVisible()

  const allTracks = tracks.getByRole('button', { name: 'All tracks' })
  const allStates = states.getByRole('button', { name: 'All states' })
  await expect(allTracks).toHaveAttribute('aria-pressed', 'true')
  await expect(allStates).toHaveAttribute('aria-pressed', 'true')

  const bench = tracks.getByRole('button', { name: 'Test bench (M)' })
  await bench.click()
  await expect(bench).toHaveAttribute('aria-pressed', 'true')
  await expect(allTracks).toHaveAttribute('aria-pressed', 'false')

  await expect(page.getByRole('status')).toBeAttached()
  await expect(page.getByRole('status')).toContainText('task files shown')
})

test('filtering by state updates the pressed chip and the result count', async ({ page }) => {
  await page.goto('?lang=en#advanced')

  const states = page.getByRole('group', { name: 'Filter by state' })
  const done = states.getByRole('button', { name: /^done/ })
  await done.click()

  await expect(done).toHaveAttribute('aria-pressed', 'true')
  await expect(states.getByRole('button', { name: 'All states' })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('status')).toContainText(/\d+ task files shown/)
})
