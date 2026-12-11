import { PAGES, expect, test } from './fixtures'

/** External links we've checked by hand: official sources, and sources cited in guides. */
const EXTERNAL = new Set(['https://www.pdpc.gov.sg', 'https://grants.gobusiness.gov.sg/support/productivity-solutions-grant',
  'https://www.digitalmarketingagency.sg/websites', 'https://www.creativeans.com/resources/web-design-singapore-real-costs-pricing-guide'])

test('every internal link and asset resolves', async ({ page, request }) => {
  test.skip(test.info().project.name !== 'desktop', 'once is enough')
  const found = new Set<string>()
  for (const p of PAGES) {
    await page.goto(p)
    for (const href of await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')!))) {
      if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('https://wa.me/')) continue
      if (EXTERNAL.has(href)) continue
      expect(href.startsWith('/') || href.startsWith('#'), `unexpected external or relative link ${href} on ${p}`).toBe(true)
      if (href.startsWith('/')) found.add(href.split('#')[0])
    }
    for (const src of await page.$$eval('img', (is) => is.map((i) => i.currentSrc || i.src))) found.add(new URL(src).pathname)
  }
  for (const u of found) expect((await request.get(u)).status(), u).toBe(200)
  for (const p of PAGES) expect(found.has(p), `${p} is linked from somewhere`).toBe(true)
})

test('sitemap lists every page and robots.txt points to it', async ({ request }) => {
  test.skip(test.info().project.name !== 'desktop', 'once is enough')
  const xml = await (await request.get('/sitemap.xml')).text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://www.example.com', ''))
  expect(locs.sort()).toEqual([...PAGES].sort())
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('User-agent: *')
  expect(robots).toContain('Sitemap: https://www.example.com/sitemap.xml')
})

test('unknown pages show the custom 404', async ({ page }) => {
  const res = await page.goto('/no-such-page/')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'This page has moved, or never existed.' })).toBeVisible()
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
})

test('main navigation reaches each section', async ({ page, isMobile }) => {
  await page.goto('/')
  for (const [label, path, heading] of [['Websites', '/website-design/', /website designed/i], ['Platform', '/business-platform/', /one private dashboard/i], ['SEO', '/seo-services/', /easier to find/i], ['Portfolio', '/portfolio/', /Demonstration/], ['Pricing', '/pricing/', /S\$250\/month/], ['About', '/about/', /better tools/]] as const) {
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: label, exact: true }).click()
    } else {
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label, exact: true }).click()
    }
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
  }
})

test('mobile menu opens, closes with Escape and returns focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  const btn = page.getByRole('button', { name: 'Open menu' })
  await btn.click()
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

test('dashboard tour tabs switch views with mouse and keyboard', async ({ page }) => {
  await page.goto('/dashboard-showcase/')
  const tabs = page.getByRole('tablist', { name: 'Dashboard views' })
  await expect(page.getByRole('tabpanel')).toHaveCount(1)
  await tabs.getByRole('tab', { name: 'Bookings' }).click()
  await expect(tabs.getByRole('tab', { name: 'Bookings' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toContainText('A week of bookings')
  await page.keyboard.press('ArrowRight')
  await expect(tabs.getByRole('tab', { name: 'Reviews' })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toContainText('Review requests')
  const box = await page.getByRole('tabpanel').locator('.scaled').boundingBox()
  expect(box!.height).toBeGreaterThan(100) // the mock-up is sized, not collapsed
})

test('feature statuses are labelled honestly', async ({ page }) => {
  await page.goto('/business-platform/notifications-automation/')
  await expect(page.getByText('Needs a connected provider').first()).toBeVisible()
  await expect(page.getByText(/Real email or SMS delivery starts once a messaging provider is connected/)).toBeVisible()
  await page.goto('/business-platform/business-assistant/')
  await expect(page.getByText(/not connected to an external AI service/)).toBeVisible()
  await page.goto('/portfolio/kinetiq-physio/')
  await expect(page.getByText('Fictional business created for demonstration. Not a Webvora client.')).toBeVisible()
})

test('pricing shows S$250/month and invents no extra terms', async ({ page }) => {
  await page.goto('/pricing/')
  await expect(page.getByText('S$250', { exact: true }).first()).toBeVisible()
  const text = (await page.locator('main').textContent())!
  expect(text).not.toMatch(/(?<!promise )unlimited (changes|support|revisions)|guaranteed (ranking|first page)|% off|discount|money-back|12-month contract/i)
  await page.goto('/seo-services/')
  expect((await page.locator('main').textContent())!).toMatch(/never guarantee positions/)
})

test('structured data is valid JSON and matches visible content', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'once is enough')
  for (const path of PAGES) {
    await page.goto(path)
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(blocks.length, path).toBe(1)
    const graph = JSON.parse(blocks[0])['@graph'] as Record<string, any>[]
    const body = (await page.locator('main').textContent())!.replace(/\s+/g, ' ')
    for (const node of graph) {
      expect(node['@type'], path).toBeTruthy()
      // nothing location-specific that the business hasn't confirmed
      expect(node['@type'], path).not.toBe('LocalBusiness')
      if (node['@type'] === 'FAQPage') for (const q of node.mainEntity) expect(body, `${path}: ${q.name}`).toContain(q.name)
      if (node['@type'] === 'Article') { expect(body).toBeTruthy(); expect(await page.locator('h1').textContent()).toContain(node.headline) }
    }
  }
})

test('guides are listed, linked and marked up as articles', async ({ page }) => {
  await page.goto('/guides/')
  const links = await page.locator('main a[href^="/guides/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))])
  expect(links.length).toBeGreaterThanOrEqual(3)
  for (const href of links) {
    await page.goto(href!)
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
    await expect(page.locator('main time[datetime]')).toHaveCount(1)
  }
})

test('price is S$250/month everywhere, and the Offer markup matches it', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'once is enough')
  for (const path of PAGES) {
    await page.goto(path)
    const text = `${await page.title()} ${await page.locator('meta[name=description]').getAttribute('content')} ${await page.locator('body').textContent()}`
    // every mention of the plan price carries the currency: no bare "$250"
    expect(text, path).not.toMatch(/(?<!S)\$250/)
    const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'] as Record<string, any>[]
    const offers = graph.flatMap((n) => (n.offers ? [n.offers] : []))
    for (const o of offers) {
      expect(o).toMatchObject({ '@type': 'Offer', price: 250, priceCurrency: 'SGD', priceSpecification: { price: 250, priceCurrency: 'SGD', unitCode: 'MON' } })
      expect(o.url, path).toBe('https://www.example.com/pricing/')
      expect(text, `${path} shows the price it marks up`).toContain('S$250/month')
    }
    if (path === '/' || path === '/pricing/') expect(offers.length, path).toBe(1)
    else expect(offers.length, `${path} should not carry the plan offer`).toBe(0)
  }
})
