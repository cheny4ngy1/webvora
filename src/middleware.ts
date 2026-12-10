import { defineMiddleware } from 'astro:middleware'
import { withBase } from './lib/paths'

/**
 * When the site is built for a sub-path (GitHub Pages project site), prefix root-relative URLs in the HTML of
 * every page with the base, so templates can keep writing "/pricing/". Astro already prefixes its own assets;
 * withBase() leaves those (and external, mailto:, tel: and #anchor links) alone. Does nothing at the root.
 */
const ATTR = /(\s(?:href|src|action|poster)=")([^"]*)"/g
const SRCSET = /(\ssrcset=")([^"]*)"/g

export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next()
  if (import.meta.env.BASE_URL === '/' || !res.headers.get('content-type')?.includes('text/html')) return res
  const html = (await res.text())
    .replace(ATTR, (_m, a: string, v: string) => `${a}${withBase(v)}"`)
    .replace(SRCSET, (_m, a: string, v: string) => `${a}${v.split(',').map((c) => c.trim().replace(/^\S+/, (u) => withBase(u))).join(', ')}"`)
  return new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers })
})
