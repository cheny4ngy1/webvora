// Webvora public website: static output, one HTML file per page.
//
// SITE_URL is the public address the site is served from, e.g. https://www.yourdomain.sg, or on a GitHub Pages
// project site https://<user>.github.io/<repo>. If it contains a path, that path becomes Astro's `base`, and
// every internal link and asset is served under it (see src/middleware.ts and src/lib/paths.ts).
// BASE_PATH overrides the base on its own (e.g. BASE_PATH=/webvora-website for a local check).
// When SITE_URL is not set, canonical links, og:url and the robots.txt sitemap line are left out instead of
// guessing a domain.
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

const url = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined
const site = url?.origin
const path = (process.env.BASE_PATH ?? url?.pathname ?? '/').replace(/\/+$/, '')
const base = path ? `${path.startsWith('/') ? '' : '/'}${path}/` : undefined

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  server: { host: '127.0.0.1', port: 4321 },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
})
