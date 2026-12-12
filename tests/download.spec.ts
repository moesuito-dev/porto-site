import { expect, test, type Page } from '@playwright/test'

const page_ = 'https://github.com/moesuito-dev/porto-releases/releases'
const release = (tag: string, prerelease: boolean, extra = {}) => {
  const v = tag.slice(1)
  return {
    tag_name: tag, prerelease, draft: false,
    assets: [`Porto-Portable-${v}.zip`, `Porto-Setup-${v}.exe`].map((name) => ({ name, size: 73_597_519, browser_download_url: `${page_}/download/${tag}/${name}` })),
    ...extra,
  }
}
const answer = (page: Page, body: unknown, status = 200) =>
  page.route('https://api.github.com/**', (route) => route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } }))
const installer = (page: Page) => page.getByRole('link', { name: 'Download for Windows' })

test('the newest release is chosen by its number', async ({ page }) => {
  await answer(page, [release('v0.1.9-beta', true), release('v0.1.10-beta', true), release('v0.2.0-beta', true, { draft: true }), release('v0.1.2-beta', true)])
  await page.goto('?lang=en')
  await expect(installer(page)).toHaveAttribute('href', `${page_}/download/v0.1.10-beta/Porto-Setup-0.1.10-beta.exe`)
  await expect(page.getByRole('link', { name: 'Portable version (.zip)' })).toHaveAttribute('href', `${page_}/download/v0.1.10-beta/Porto-Portable-0.1.10-beta.zip`)
  await expect(page.getByTestId('download')).toContainText('Porto 0.1.10-beta · 74 MB')
})

test('a finished release comes before a newer beta', async ({ page }) => {
  await answer(page, [release('v1.1.0-beta', true), release('v1.0.0', false)])
  await page.goto('?lang=en')
  await expect(installer(page)).toHaveAttribute('href', `${page_}/download/v1.0.0/Porto-Setup-1.0.0.exe`)
})

test('without an answer, or with files from elsewhere, the buttons open the releases page', async ({ page }) => {
  const odd = release('v9.0.0', false)
  odd.assets.forEach((a) => (a.browser_download_url = 'https://example.com/x.exe'))
  await answer(page, [odd])
  await page.goto('?lang=en')
  await expect(installer(page)).toHaveAttribute('href', page_)
  await page.unrouteAll()
  await answer(page, { message: 'rate limited' }, 403)
  await page.reload()
  await expect(installer(page)).toHaveAttribute('href', page_)
})
