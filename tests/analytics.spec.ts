import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'

const GA = 'G-NR6KC446E9'

/** Records Google Analytics requests without letting any reach Google. */
async function blockGoogle(page: import('@playwright/test').Page) {
  const hits: string[] = []
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => { hits.push(route.request().url()); return route.abort('blockedbyclient') })
  return hits
}

test.describe('analytics consent', () => {
  test.use({ analyticsConsent: null })

  test('nothing loads until the visitor accepts; the choice is remembered', async ({ page }) => {
    const hits = await blockGoogle(page)
    await page.goto('/')
    const banner = page.getByRole('region', { name: 'Cookie consent' })
    await expect(banner).toBeVisible()
    await expect(banner.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy/#analytics')
    await page.waitForTimeout(500)
    expect(hits).toEqual([])
    expect(await page.evaluate(() => typeof (window as { gtag?: unknown }).gtag)).toBe('undefined')

    await banner.getByRole('button', { name: 'Accept' }).click()
    await expect(banner).toBeHidden()
    await expect.poll(() => hits.length).toBeGreaterThan(0)
    expect(hits[0]).toContain(`googletagmanager.com/gtag/js?id=${GA}`)

    await page.goto('/pricing/')
    await expect(banner).toBeHidden()
    await expect.poll(() => hits.filter((h) => h.includes('gtag/js')).length).toBe(2)
  })

  test('declining loads nothing, and Cookie settings lets the visitor change their mind', async ({ page }) => {
    const hits = await blockGoogle(page)
    await page.goto('/')
    const banner = page.getByRole('region', { name: 'Cookie consent' })
    await banner.getByRole('button', { name: 'Decline' }).click()
    await expect(banner).toBeHidden()
    await page.goto('/about/')
    await expect(banner).toBeHidden()
    await page.waitForTimeout(500)
    expect(hits).toEqual([])

    await page.getByRole('button', { name: 'Cookie settings' }).click()
    await expect(banner).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Accept' })).toBeFocused()
    await banner.getByRole('button', { name: 'Accept' }).click()
    await expect.poll(() => hits.length).toBeGreaterThan(0)

    // Withdrawing consent removes the _ga cookies.
    await page.evaluate(() => { document.cookie = '_ga=GA1.1.1; path=/'; document.cookie = '_ga_NR6KC446E9=GS1; path=/' })
    await page.getByRole('button', { name: 'Cookie settings' }).click()
    await banner.getByRole('button', { name: 'Decline' }).click()
    expect(await page.evaluate(() => document.cookie)).not.toContain('_ga')
    expect(await page.evaluate(() => localStorage.getItem('webvora-analytics-consent'))).toBe('denied')
  })

  test('the banner does not overlap the WhatsApp button', async ({ page }) => {
    await page.goto('/')
    const a = (await page.getByRole('region', { name: 'Cookie consent' }).boundingBox())!
    const b = (await page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' }).boundingBox())!
    const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
    expect(overlap).toBe(false)
    const axe = await new AxeBuilder({ page }).include('#consent').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(axe.violations.map((v) => v.id)).toEqual([])
  })
})
