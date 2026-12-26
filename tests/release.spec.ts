import { answer, en, expect, pt, releasesPage, snapshot, test } from './site'

const body = `## Português

Resumo em português.

- **Coisa nova.** Ela faz isto. E mais.
- **Outra coisa:** detalhe.

## English

Summary in English.

- **New thing.** It does this. And more.

**SHA-256**

Porto-Setup.exe
\`feedbeef\`
`
const release = (tag: string, extra = {}) => ({
  tag_name: tag, prerelease: tag.includes('-'), draft: false, published_at: '2030-01-02T03:04:05Z', body,
  assets: [`Porto-Portable-${tag.slice(1)}.zip`, `Porto-Setup-${tag.slice(1)}.exe`].map((name) => ({ name, size: 213_451_115, browser_download_url: `${releasesPage}/download/${tag}/${name}` })),
  ...extra,
})

test('a version from GitHub changes the download, the highlights and the changelog by itself', async ({ page }) => {
  await answer(page, [release('v7.0.9-beta'), release('v7.0.10-beta'), release('v7.1.0-beta', { draft: true })])
  await page.goto('')
  const download = page.getByTestId('download')
  await expect(download.getByRole('link', { name: 'Download Porto 7.0.10 beta' })).toHaveAttribute('href', `${releasesPage}/download/v7.0.10-beta/Porto-Setup-7.0.10-beta.exe`)
  await expect(download.getByRole('link', { name: en.home.portable })).toHaveAttribute('href', /Porto-Portable-7\.0\.10-beta\.zip$/)
  await expect(download).toContainText('213 MB')
  await expect(download).toContainText('2 January 2030')
  await expect(page.getByTestId('highlights')).toHaveText('New thingIt does this.')
  // Every plan on the page is out by then: that part goes away.
  await expect(page.getByRole('heading', { name: en.home.next.title })).toHaveCount(0)

  await page.getByRole('link', { name: en.home.news.all }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Porto 7.0.10 beta', 'Porto 7.0.9 beta'])
  const newest = page.locator('[id="v7.0.10-beta"]')
  await expect(newest).toContainText('Summary in English.')
  await expect(newest).not.toContainText('Resumo')
  await expect(newest).not.toContainText('feedbeef')
  await page.getByRole('button', { name: 'pt', exact: true }).click()
  await expect(newest).toContainText('Resumo em português.')
  await expect(newest).not.toContainText('Summary')
})

test('a finished version comes before a newer beta', async ({ page }) => {
  await answer(page, [release('v7.1.0-beta'), release('v7.0.0')])
  await page.goto('')
  await expect(page.getByRole('link', { name: 'Download Porto 7.0.0' })).toBeVisible()
})

test('when GitHub does not answer, the snapshot stands in', async ({ page }) => {
  await page.goto('')
  await expect(page.getByTestId('download').getByRole('link').first()).toHaveAttribute('href', snapshot.installer.url)
  await expect(page.getByTestId('highlights').getByRole('listitem').first()).toBeVisible()
  await page.goto('changelog/')
  await expect(page.getByRole('article').first()).toHaveAttribute('id', `v${snapshot.version}`)
})

test('an old version without a Portuguese half says so', async ({ page }) => {
  await page.goto('changelog/?lang=pt')
  const old = page.locator('[id="v0.1.6-beta"]')
  await expect(old).toContainText(pt.changelog.onlyEnglish)
  await expect(page.locator('[id="v0.1.9-beta"]')).not.toContainText(pt.changelog.onlyEnglish)
})
