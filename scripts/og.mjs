// Renders public/og-webvora.jpg (1200x630 social share image) from local fonts and the hero render.
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
const b64 = (p) => readFileSync(p).toString('base64')
const manrope = b64('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')
const serif = b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')
const hero = b64('src/assets/renders/hero.png')
const html = `<!doctype html><html><head><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${manrope})}@font-face{font-family:S;font-style:italic;src:url(data:font/woff2;base64,${serif})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0a0f1c;font-family:M;color:#fff;overflow:hidden;position:relative}
.glow{position:absolute;right:-160px;bottom:-260px;width:700px;height:700px;border-radius:50%;background:radial-gradient(closest-side,rgba(67,56,202,.75),transparent)}
.wrap{position:absolute;left:72px;top:70px;width:560px}.logo{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;letter-spacing:-.04em}
h1{margin-top:58px;font-size:58px;line-height:1.04;font-weight:700;letter-spacing:-.03em}em{font-family:S;font-weight:400;color:#8b9cff;letter-spacing:0}
p{margin-top:26px;font-size:22px;line-height:1.45;color:rgba(255,255,255,.66)}.price{margin-top:34px;display:inline-block;padding:12px 22px;border-radius:999px;background:rgba(255,255,255,.08);font-weight:700;font-size:20px}
img{position:absolute;right:-70px;top:140px;width:720px}</style></head><body><div class="glow"></div>
<div class="wrap"><div class="logo"><svg width="46" height="46" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#fff"/><path d="M14 19 L25 46 L32 29" fill="none" stroke="#0d1322" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 29 L39 46 L50 19" fill="none" stroke="#7f8cff" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Webvora</div>
<h1>Your website. Your business tools. <em>One platform.</em></h1><p>Website design, hosting and a business dashboard for Singapore small businesses.</p><span class="price">S$250/month</span></div>
<img src="data:image/png;base64,${hero}"></body></html>`
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.route('**/*', (r) => (r.request().url().startsWith('data:') ? r.continue() : r.abort()))
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og-webvora.jpg', type: 'jpeg', quality: 88 })
await browser.close()
console.log('og image written')
