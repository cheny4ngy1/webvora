// Checks a build made for a GitHub Pages *project site* (served from a sub-path such as /webvora-website/).
//
//   SITE_URL=https://<user>.github.io/<repo> npm run build
//   node scripts/check-pages.mjs https://<user>.github.io/<repo>
//
// Serves dist/ locally the way GitHub Pages does (directory index.html, 301 to the trailing-slash URL,
// 404.html for unknown paths), then crawls every page in the sitemap and checks:
//   - every internal link, image, stylesheet, script, font and manifest icon is under the base path and loads;
//   - canonical, og:url, og:image and JSON-LD URLs use the public address including the base path;
//   - the S$250/month SGD Offer is intact on / and /pricing/;
//   - robots.txt, sitemap.xml, the web manifest and the 404 page behave correctly.
// Nothing is fetched from the internet: the public URL is only used for comparisons.
import { createServer } from 'node:http'
import { readFile, readdir, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const publicUrl = new URL((process.argv[2] ?? 'https://example.github.io/webvora-website').replace(/\/?$/, '/'))
const BASE = publicUrl.pathname // e.g. /webvora-website/
const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.xml': 'application/xml', '.txt': 'text/plain',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x')
  const send404 = async () => { res.writeHead(404, { 'content-type': TYPES['.html'] }); res.end(await readFile(join(DIST, '404.html'))) }
  if (!pathname.startsWith(BASE)) return send404()
  const rel = normalize(decodeURIComponent(pathname.slice(BASE.length))).replace(/^(\.\.[/\\])+/, '')
  let file = join(DIST, rel)
  try {
    const s = await stat(file)
    if (s.isDirectory()) {
      if (!pathname.endsWith('/')) { res.writeHead(301, { location: `${pathname}/` }); return res.end() }
      file = join(file, 'index.html')
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(await readFile(file))
  } catch { return send404() }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const local = `http://127.0.0.1:${server.address().port}`
const toLocal = (u) => (u.startsWith(publicUrl.origin) ? local + u.slice(publicUrl.origin.length) : u)

const problems = []
const fail = (msg) => problems.push(msg)
const ok = new Map()
const check = async (path, from) => {
  if (ok.has(path)) return ok.get(path)
  const r = await fetch(local + path, { redirect: 'manual' })
  ok.set(path, r.status)
  if (r.status !== 200) fail(`${path} returned ${r.status} (linked from ${from})`)
  return r.status
}

// sitemap
const sitemap = await (await fetch(`${local}${BASE}sitemap.xml`)).text()
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
// Every built page except the 404 page should be in the sitemap.
const built = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('index.html') && !f.startsWith('404')).length
if (pages.length !== built) fail(`sitemap has ${pages.length} URLs, but ${built} pages were built`)
for (const p of pages) if (!p.startsWith(publicUrl.href)) fail(`sitemap URL ${p} is not under ${publicUrl.href}`)

// robots.txt
const robots = await (await fetch(`${local}${BASE}robots.txt`)).text()
if (!robots.includes(`Sitemap: ${publicUrl.href}sitemap.xml`)) fail(`robots.txt Sitemap line is wrong:\n${robots}`)

const internal = (u) => u.startsWith('/') && !u.startsWith('//')
for (const pageUrl of pages) {
  const path = new URL(pageUrl).pathname
  const res = await fetch(toLocal(pageUrl))
  if (res.status !== 200) { fail(`${path} returned ${res.status}`); continue }
  const html = await res.text()
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1])
    .concat([...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((c) => c.trim().split(/\s+/)[0])))
  for (const r of refs) {
    if (r.startsWith(publicUrl.origin)) { if (!r.startsWith(publicUrl.href)) fail(`${path}: absolute URL outside the base: ${r}`); continue }
    if (!internal(r)) continue
    if (!r.startsWith(BASE)) { fail(`${path}: root-relative URL without the base path: ${r}`); continue }
    await check(r.split('#')[0], path)
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  if (canonical !== pageUrl) fail(`${path}: canonical ${canonical} should be ${pageUrl}`)
  if (!html.includes(`<meta property="og:url" content="${pageUrl}"`)) fail(`${path}: og:url missing or wrong`)
  if (!html.includes(`<meta property="og:image" content="${publicUrl.href}og-webvora.jpg"`)) fail(`${path}: og:image is not ${publicUrl.href}og-webvora.jpg`)
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  for (const u of JSON.stringify(ld).match(/https?:\/\/[^"]+/g) ?? []) if (u.startsWith(publicUrl.origin) && !u.startsWith(publicUrl.href)) fail(`${path}: JSON-LD URL outside the base: ${u}`)
  const offers = ld['@graph'].flatMap((n) => (n.offers ? [n.offers] : []))
  if (path === BASE || path === `${BASE}pricing/`) {
    const o = offers[0]
    if (offers.length !== 1 || o.price !== 250 || o.priceCurrency !== 'SGD' || o.priceSpecification?.unitCode !== 'MON' || o.url !== `${publicUrl.href}pricing/`) fail(`${path}: Offer is wrong: ${JSON.stringify(offers)}`)
    if (!html.includes('S$250/month')) fail(`${path}: visible S$250/month missing`)
  } else if (offers.length) fail(`${path}: unexpected Offer`)
  // CSS url(...) references
  for (const css of refs.filter((r) => r.endsWith('.css'))) {
    const text = await (await fetch(local + css)).text()
    for (const m of text.matchAll(/url\(([^)]+)\)/g)) {
      const u = m[1].replace(/["']/g, '')
      if (internal(u)) { if (!u.startsWith(BASE)) fail(`${css}: url(${u}) without base`); else await check(u, css) }
    }
  }
}

// manifest icons resolve relative to the manifest
const manifestUrl = `${BASE}site.webmanifest`
const manifest = JSON.parse(await (await fetch(local + manifestUrl)).text())
for (const i of manifest.icons) await check(new URL(i.src, `http://x${manifestUrl}`).pathname, 'site.webmanifest')
if (new URL(manifest.start_url, `http://x${manifestUrl}`).pathname !== BASE) fail(`manifest start_url resolves outside ${BASE}`)

// GitHub Pages behaviour: trailing-slash redirect and the custom 404 page
const redirect = await fetch(`${local}${BASE}pricing`, { redirect: 'manual' })
if (redirect.status !== 301 || redirect.headers.get('location') !== `${BASE}pricing/`) fail('no trailing-slash redirect for /pricing')
const missing = await fetch(`${local}${BASE}no-such-page/`)
const missingHtml = await missing.text()
if (missing.status !== 404 || !missingHtml.includes('Page not found')) fail('unknown URL does not serve 404.html with status 404')
for (const m of missingHtml.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) if (!m[1].startsWith(BASE)) fail(`404 page: link without base: ${m[1]}`)

server.close()
console.log(`Checked ${pages.length} pages and ${ok.size} linked URLs under ${publicUrl.href}`)
if (problems.length) { console.error(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`); process.exit(1) }
console.log('GitHub Pages build: all checks passed.')
