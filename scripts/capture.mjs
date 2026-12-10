// Captures the dashboard and phone mock-ups as PNG textures for the Blender device render.
// Needs the dev server running (npm run dev). Output: scripts/.capture/*.png (not shipped).
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
mkdirSync('scripts/.capture', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 })
await page.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()))
await page.goto('http://127.0.0.1:4321/dashboard-showcase/', { waitUntil: 'networkidle' })
await page.addStyleTag({ content: '.scaled-inner{transform:none!important}.scaled{height:auto!important;overflow:visible!important;width:auto!important}[data-reveal]{opacity:1!important;transform:none!important}' })
await page.locator('[role=tabpanel]:not([hidden]) [data-app]').first().screenshot({ path: 'scripts/.capture/screen.png' })
await page.locator('[data-phone-screen]').first().screenshot({ path: 'scripts/.capture/phone.png' })
await browser.close()
console.log('captured')
