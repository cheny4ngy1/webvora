import { test as base, expect } from '@playwright/test'
export { expect }

/** Blocks every request that isn't to the local preview server and records console errors. */
export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errors: string[] = []
    await page.route('**/*', (route) => {
      const u = new URL(route.request().url())
      return ['127.0.0.1', 'localhost'].includes(u.hostname) || u.protocol === 'data:' || u.protocol === 'blob:' ? route.continue() : route.abort('blockedbyclient')
    })
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(e.message))
    await use(errors)
  },
})

export const PAGES = [
  '/', '/website-design/', '/business-platform/', '/business-platform/business-overview/', '/business-platform/customer-management/',
  '/business-platform/enquiry-management/', '/business-platform/booking-management/', '/business-platform/review-management/',
  '/business-platform/notifications-automation/', '/business-platform/business-assistant/', '/business-platform/business-analytics/',
  '/business-platform/customer-follow-ups/', '/business-platform/job-capture/', '/dashboard-showcase/', '/portfolio/',
  '/portfolio/timberlane-flooring/', '/portfolio/kinetiq-physio/', '/portfolio/neatly-cleaning/', '/how-it-works/', '/pricing/',
  '/seo-services/', '/about/', '/faq/', '/contact/', '/guides/', '/guides/website-cost-singapore/',
  '/guides/small-business-website-checklist/', '/guides/website-design-and-seo/', '/privacy/', '/terms/',
]
