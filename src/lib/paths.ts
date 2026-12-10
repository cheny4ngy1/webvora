/**
 * The site can be served from the domain root ("/") or from a sub-path such as "/webvora-website/" on a
 * GitHub Pages project site. Write internal links as root paths ("/pricing/"); these helpers add the base.
 */
const prefix = import.meta.env.BASE_URL.replace(/\/+$/, '') // '' at the root, '/webvora-website' on a sub-path

const isRootPath = (p: string) => p.startsWith('/') && !p.startsWith('//')
const hasBase = (p: string) => prefix !== '' && (p === prefix || p.startsWith(`${prefix}/`) || p.startsWith(`${prefix}#`))

/** "/pricing/" → "/webvora-website/pricing/" (unchanged at the root, for external URLs, or if already prefixed). */
export const withBase = (p: string) => (isRootPath(p) && !hasBase(p) ? prefix + p : p)

/** The page path without the base: "/webvora-website/pricing/" → "/pricing/". */
export const stripBase = (p: string) => (hasBase(p) ? p.slice(prefix.length) || '/' : p)

/** Absolute URL for a root path when the site address is known, otherwise the base-prefixed path. */
export const absUrl = (p: string, site: URL | undefined) => (site ? new URL(withBase(p), site).href : withBase(p))
