import type { APIRoute } from 'astro'
import { features } from '../data/site'
import { demos } from '../data/portfolio'
import { guides } from '../data/seo'
import { withBase } from '../lib/paths'

/** XML sitemap of every public page. Absolute URLs need SITE_URL (see README); without it the
 *  local preview address is used, which is fine for checking but must not be submitted to Google. */
export const pages = [
  '/', '/website-design/', '/business-platform/', ...features.map((f) => `/business-platform/${f.slug}/`), '/dashboard-showcase/',
  '/portfolio/', ...demos.map((d) => `/portfolio/${d.slug}/`), '/how-it-works/', '/pricing/', '/seo-services/', '/about/', '/faq/', '/contact/',
  '/guides/', ...guides.map((g) => `/guides/${g.slug}/`), '/privacy/', '/terms/',
]
export const GET: APIRoute = ({ site }) => {
  const base = site?.href ?? 'http://127.0.0.1:4321/'
  const urls = pages.map((p) => `  <url><loc>${new URL(withBase(p), base).href}</loc><priority>${p === '/' ? '1.0' : p.split('/').length > 3 ? '0.6' : '0.8'}</priority></url>`).join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
