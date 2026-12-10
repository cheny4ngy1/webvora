import { absUrl } from '../lib/paths'
import type { APIRoute } from 'astro'
/** robots.txt. The Sitemap line is only added when SITE_URL is set, so no domain is guessed. */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${absUrl('/sitemap.xml', site)}\n` : ''}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
