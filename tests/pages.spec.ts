import AxeBuilder from '@axe-core/playwright'
import { PAGES, expect, test } from './fixtures'

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} renders, has SEO metadata, no console errors, no overflow, no axe violations`, async ({ page, errors }, info) => {
      const res = await page.goto(path)
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)
      const title = await page.title()
      expect(title.length).toBeGreaterThan(10)
      expect(title.length).toBeLessThanOrEqual(70)
      const desc = await page.locator('meta[name=description]').getAttribute('content')
      expect(desc!.length).toBeGreaterThan(50)
      expect(desc!.length).toBeLessThanOrEqual(170)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://www.example.com${path}`)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://www.example.com/og-webvora.jpg')
      const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
      expect(ld['@graph'].some((n: { '@type': string }) => n['@type'] === 'Organization')).toBe(true)
      // heading levels never skip (h1 -> h3 without an h2)
      const levels = await page.$$eval('main h1, main h2, main h3, main h4', (hs) => hs.filter((h) => h.getClientRects().length && !h.closest('[aria-hidden="true"]')).map((h) => Number(h.tagName[1])))
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `heading order ${levels.join(',')}`).toBeLessThanOrEqual(1)
      // images have alt text (empty alt only for decorative images)
      expect(await page.$$eval('img', (imgs) => imgs.filter((i) => !i.hasAttribute('alt')).length)).toBe(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      // Product mockups are decorative illustrations (aria-hidden, described by a figcaption), so they're excluded.
      // axe samples colours as rendered; show scroll-reveal content in its final state first
      await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')))
      await page.waitForTimeout(900)
      const axe = await new AxeBuilder({ page }).exclude('[aria-hidden="true"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), info.project.name).toEqual([])
      expect(errors).toEqual([])
    })
  }

  test('titles and descriptions are unique', async ({ page }) => {
    const seen = new Map<string, string>(), descs = new Map<string, string>()
    for (const p of PAGES) {
      await page.goto(p)
      const t = await page.title(), d = (await page.locator('meta[name=description]').getAttribute('content'))!
      expect(seen.get(t), `duplicate title on ${p}`).toBeUndefined(); seen.set(t, p)
      expect(descs.get(d), `duplicate description on ${p}`).toBeUndefined(); descs.set(d, p)
    }
  })
})
