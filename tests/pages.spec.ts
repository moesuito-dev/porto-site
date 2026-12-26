import { address, en, expect, h1, pageIds, pt, test, titles } from './site'

for (const id of pageIds) {
  test(`${id} opens by its own address, reload included`, async ({ page }) => {
    const first = await page.goto(address(id))
    expect(first?.status()).toBe(200)
    await expect(h1(page)).toHaveText(titles(en)[id])
    await expect(page).toHaveTitle(en.meta.pages[id].title)
    expect((await page.reload())?.status()).toBe(200)
    await expect(h1(page)).toHaveText(titles(en)[id])
    await expect(page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: en.meta.pages[id].nav })).toHaveAttribute('aria-current', 'page')
  })

  test(`${id} says its own title and address in the file itself, for shared links`, async ({ request }) => {
    const html = await (await request.get(address(id))).text()
    expect(html).toContain(`<title>${en.meta.pages[id].title}</title>`)
    expect(html).toContain(`<link rel="canonical" href="https://moesuito-dev.github.io/porto-site/${address(id)}"`)
  })
}

test('an address without the final slash still opens the page', async ({ page }) => {
  await page.goto('native?lang=pt')
  await expect(page).toHaveURL(/\/native\/\?lang=pt$/)
  await expect(h1(page)).toHaveText(pt.native.title)
})

test('an unknown address answers 404, inside the site', async ({ page }) => {
  expect((await page.goto('nothing-here/'))?.status()).toBe(404)
  await expect(h1(page)).toHaveText(en.meta.notFound.title)
  await page.getByRole('link', { name: en.meta.notFound.back }).click()
  await expect(h1(page)).toHaveText(titles(en).home)
})

test('the menu moves between pages, and back and forward work', async ({ page }) => {
  await page.goto('')
  const nav = page.getByRole('navigation', { name: 'Pages' })
  await nav.getByRole('link', { name: 'Native' }).click()
  await expect(page).toHaveURL(/\/porto-site\/native\/$/)
  await expect(h1(page)).toHaveText(en.native.title)
  await nav.getByRole('link', { name: 'Team' }).click()
  await expect(h1(page)).toHaveText(en.ranking.title)
  await page.goBack()
  await expect(h1(page)).toHaveText(en.native.title)
  await page.goForward()
  await expect(h1(page)).toHaveText(en.ranking.title)
})

test('links to the tabs of the old one-page site open the right page', async ({ page }) => {
  await page.goto('#ranking')
  await expect(h1(page)).toHaveText(en.ranking.title)
  await expect(page).toHaveURL(/\/contributors\/$/)
  await page.goto('about:blank')
  await page.goto('?lang=pt#advanced')
  await expect(page).toHaveURL(/\/about\//)
})

test('a link to a part of a page lands on it', async ({ page }) => {
  await page.goto('native/#phase-2')
  await expect(page.locator('#phase-2')).toBeInViewport()
  await page.goto('changelog/#v0.1.7-beta')
  await expect(page.locator('[id="v0.1.7-beta"]')).toBeInViewport()
  await expect(page.locator('[id="v0.1.7-beta"] details')).toHaveAttribute('open')
})

test('the skip link goes to the content and stays on the page', async ({ page }) => {
  await page.goto('native/')
  await expect(h1(page)).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('#content')).toBeFocused()
  await expect(h1(page)).toHaveText(en.native.title)
})

test('nothing is fetched from anywhere but the site and GitHub\'s API', async ({ page }) => {
  const hosts = new Set<string>()
  page.on('request', (r) => hosts.add(new URL(r.url()).host))
  for (const id of pageIds) {
    await page.goto(`${address(id)}?lang=pt`)
    await expect(h1(page)).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForLoadState('networkidle')
  }
  hosts.delete('api.github.com')
  expect([...hosts]).toEqual([new URL(page.url()).host])
})
