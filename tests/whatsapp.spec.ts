import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'

const NUMBER = '6587105666'

/** Stops window.open from leaving the page and records the URL WhatsApp would be opened with. */
async function captureOpen(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    ;(window as unknown as { __opened: string[] }).__opened = []
    window.open = ((url: string) => { (window as unknown as { __opened: string[] }).__opened.push(String(url)); return {} as Window }) as typeof window.open
  })
}
const opened = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened)

test.describe('WhatsApp widget', () => {
  test('appears on every kind of page, bottom-right, closed by default', async ({ page }) => {
    for (const p of ['/', '/pricing/', '/contact/', '/guides/', '/no-such-page/']) {
      await page.goto(p)
      const launch = page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' })
      await expect(launch, p).toBeVisible()
      await expect(launch).toHaveAttribute('aria-expanded', 'false')
      await expect(page.getByRole('dialog', { name: 'Webvora on WhatsApp' })).toBeHidden()
      const box = (await launch.boundingBox())!
      const vp = page.viewportSize()!
      expect(vp.width - (box.x + box.width), 'right edge').toBeLessThan(32)
      expect(vp.height - (box.y + box.height), 'bottom edge').toBeLessThan(32)
    }
  })

  test('validates, then opens WhatsApp to 6587105666 with every detail in the message', async ({ page }) => {
    await captureOpen(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' }).click()
    const dialog = page.getByRole('dialog', { name: 'Webvora on WhatsApp' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByLabel('Full name')).toBeFocused()

    // Required fields are checked first; nothing opens.
    await dialog.getByRole('button', { name: 'Send via WhatsApp' }).click()
    await expect(dialog.getByText('Please enter your name.')).toBeVisible()
    await expect(dialog.getByText('Please choose a service.')).toBeVisible()
    await expect(dialog.getByText('Please write a short message.')).toBeVisible()
    await expect(dialog.getByLabel('Full name')).toBeFocused()
    await dialog.getByLabel(/Phone number/).fill('abc')
    await dialog.getByRole('button', { name: 'Send via WhatsApp' }).click()
    await expect(dialog.getByText(/valid phone number/)).toBeVisible()
    expect(await opened(page)).toEqual([])

    const entry = {
      name: 'Tan Mei Ling',
      business: 'Mei Ling Bakes & Co.',
      phone: '+65 9123 4567',
      service: 'Business dashboard',
      message: 'Hi, I need a website with online bookings.\nCan we talk next week?',
    }
    await dialog.getByLabel('Full name').fill(entry.name)
    await dialog.getByLabel(/Your business/).fill(entry.business)
    await dialog.getByLabel(/Phone number/).fill(entry.phone)
    await dialog.getByLabel('Service you’re interested in').selectOption(entry.service)
    await dialog.getByLabel('Your message').fill(entry.message)
    await dialog.getByRole('button', { name: 'Send via WhatsApp' }).click()

    const urls = await opened(page)
    expect(urls).toHaveLength(1)
    const url = new URL(urls[0])
    expect(url.origin + url.pathname).toBe(`https://wa.me/${NUMBER}`)
    const text = url.searchParams.get('text')!
    for (const v of Object.values(entry)) expect(text).toContain(v)
    expect(text).toContain(`*Name:* ${entry.name}`)
    expect(text).toContain(`*Business:* ${entry.business}`)
    expect(text).toContain(`*Phone:* ${entry.phone}`)
    expect(text).toContain(`*Interested in:* ${entry.service}`)
    expect(text).toContain(`*Message:*\n${entry.message}`)
    // The site doesn't claim to send anything itself.
    await expect(dialog.getByText(/Nothing is sent until you press Send/)).toBeVisible()
  })

  test('optional fields left empty are left out of the message', async ({ page }) => {
    await captureOpen(page)
    await page.goto('/pricing/')
    await page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' }).click()
    const dialog = page.getByRole('dialog', { name: 'Webvora on WhatsApp' })
    await dialog.getByLabel('Full name').fill('Ali')
    await dialog.getByLabel('Service you’re interested in').selectOption('SEO services')
    await dialog.getByLabel('Your message').fill('Interested in SEO help.')
    await dialog.getByRole('button', { name: 'Send via WhatsApp' }).click()
    const text = new URL((await opened(page))[0]).searchParams.get('text')!
    expect(text).not.toContain('*Business:*')
    expect(text).not.toContain('*Phone:*')
    expect(text).toContain('*Name:* Ali')
  })

  test('closes with the close button, the launcher and Escape, returning focus', async ({ page }) => {
    await page.goto('/')
    const launch = page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' })
    const dialog = page.getByRole('dialog', { name: 'Webvora on WhatsApp' })
    await launch.click()
    await dialog.getByRole('button', { name: 'Close WhatsApp enquiry' }).click()
    await expect(dialog).toBeHidden()
    await expect(launch).toBeFocused()
    await expect(launch).toHaveAttribute('aria-expanded', 'false')
    await launch.click()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await launch.click()
    await launch.click()
    await expect(dialog).toBeHidden()
  })

  test('fits the screen and passes axe when open', async ({ page }) => {
    await page.goto('/contact/')
    await page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' }).click()
    const dialog = page.getByRole('dialog', { name: 'Webvora on WhatsApp' })
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(400)
    const box = (await dialog.boundingBox())!
    const vp = page.viewportSize()!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width)
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height)
    // The send button can be reached by scrolling inside the panel.
    await dialog.getByRole('button', { name: 'Send via WhatsApp' }).scrollIntoViewIfNeeded()
    await expect(dialog.getByRole('button', { name: 'Send via WhatsApp' })).toBeInViewport()
    const axe = await new AxeBuilder({ page }).include('#wa-widget').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(axe.violations.map((v) => v.id)).toEqual([])
  })

  test('does not cover the footer’s last line at the bottom of the page', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(300)
    const launch = (await page.getByRole('button', { name: 'Chat with Webvora on WhatsApp' }).boundingBox())!
    const covered = await page.$$eval('footer a, footer p, footer li', (els, b) => els.filter((e) => {
      const r = e.getBoundingClientRect()
      return r.width > 0 && r.right > b.x && r.left < b.x + b.width && r.bottom > b.y && r.top < b.y + b.height
    }).map((e) => e.textContent?.trim()), launch)
    expect(covered).toEqual([])
  })
})

test.describe('phone number', () => {
  test('is a tap-to-call link on the Contact page, in the footer and in the call-to-action', async ({ page }) => {
    await page.goto('/contact/')
    const tel = page.locator('main a[href="tel:+6587105666"]')
    await expect(tel.first()).toBeVisible()
    await expect(page.locator('aside a[href="tel:+6587105666"]')).toHaveText('+65 8710 5666')
    await expect(page.locator('footer a[href="tel:+6587105666"]')).toHaveText('+65 8710 5666')
    await expect(page.locator('main a[href^="https://wa.me/6587105666"]').first()).toBeVisible()
    await page.goto('/')
    await expect(page.locator('main a[href="tel:+6587105666"]')).toHaveCount(1)
  })

  test('the Contact page WhatsApp link opens the enquiry panel', async ({ page }) => {
    await page.goto('/contact/')
    await page.locator('main [data-wa-open]').first().click()
    await expect(page.getByRole('dialog', { name: 'Webvora on WhatsApp' })).toBeVisible()
  })
})
