// Lab measurement of LCP, CLS and page weight on a throttled mobile profile (Pixel 7, 4x CPU slowdown,
// ~1.6 Mbps / 150 ms network). Run `npm run preview` first. Lab numbers only: real-user Core Web Vitals
// come from Search Console once the site is live.
import { chromium, devices } from '@playwright/test'
const base = process.argv[2] ?? 'http://127.0.0.1:4322'
const paths = ['/', '/website-design/', '/business-platform/', '/pricing/', '/seo-services/', '/guides/website-cost-singapore/']
const browser = await chromium.launch()
for (const p of paths) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'] })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  let bytes = 0
  page.on('response', async (r) => { try { bytes += (await r.body()).length } catch {} })
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(base + p, { waitUntil: 'load' })
  await page.waitForTimeout(1500)
  const { lcp, cls } = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }))
  console.log(`${p.padEnd(36)} LCP ${(lcp / 1000).toFixed(2)}s  CLS ${cls.toFixed(3)}  resources ${(bytes / 1024).toFixed(0)} KB (uncompressed)`)
  await ctx.close()
}
await browser.close()
