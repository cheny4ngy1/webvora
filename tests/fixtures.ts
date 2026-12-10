import { test as base, expect } from '@playwright/test'
export { expect }

/**
 * errors: blocks every request that isn't to the local preview server and records console errors.
 * analyticsConsent: the cookie-banner choice stored before each page loads ('denied' by default, so the banner
 * stays out of the way); set it to null with test.use() to see the banner.
 */
export const test = base.extend<{ errors: string[]; analyticsConsent: string | null; consentSetup: void }>({
  analyticsConsent: ['denied', { option: true }],
  consentSetup: [async ({ page, analyticsConsent }, use) => {
    if (analyticsConsent) await page.addInitScript((v) => localStorage.setItem('webvora-analytics-consent', v), analyticsConsent)
    await use()
  }, { auto: true }],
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
  '/guides/small-business-website-checklist/', '/guides/website-design-and-seo/', '/guides/website-booking-enquiry-system/',
  '/guides/service-business-website-by-industry/', '/privacy/', '/terms/',
]
