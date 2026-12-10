# Webvora website: SEO audit

**Date:** 10 December 2026
**Scope:** every page of the local build (`npm run build` with `SITE_URL=https://www.example.com` as a stand-in domain). The site is not live, so no Google data (indexing, impressions, rankings, field Core Web Vitals) exists yet.
**Method:**
- a script read every built HTML page: titles, descriptions, headings, word counts, images and JSON-LD;
- Playwright tests checked every page on desktop and mobile;
- lab performance was measured with `scripts/perf.mjs` (Pixel 7 profile, 4× CPU slowdown, ~1.6 Mbps network);
- every page was reviewed manually in Chrome.

## Summary

The technical foundations were already sound. The weaknesses were in **search targeting and content depth**:
- the main headings were slogans that didn't name the service;
- several commercial pages were thin;
- feature-page descriptions were too short;
- there was no content for the informational searches business owners make before choosing a provider.

## Findings, prioritised

| # | Priority | Problem found | Status |
|---|---|---|---|
| 1 | High | H1s on the home, website design, SEO, platform and pricing pages were slogans ("Be easier to find on Google.", "Run your day from one private dashboard.") that didn't name the service being offered. | Fixed: the visible eyebrow is now part of each H1, e.g. "Website design in Singapore: A website designed to bring in real enquiries." The look is unchanged. |
| 2 | High | Thin commercial pages: Website design ~500 words, SEO services ~360, About ~240, feature pages ~240–390. | Fixed: added industry, comparison, process, local SEO and FAQ sections; feature pages gained related-feature and plan sections. |
| 3 | High | No informational content for searches such as "how much does a website cost in Singapore". Competitors rank guides for these. | Fixed: new `/guides/` section with three original guides. |
| 4 | High | Feature-page meta descriptions were 80–99 characters, and their titles were generic ("Review request management"). | Fixed: all ten rewritten (125–158 characters) around how owners describe the problem. |
| 5 | Medium | "Automatic customer follow-ups" title implied messages are sent automatically, but sending needs a provider. | Fixed: now "Customer follow-up planning and tracking". |
| 6 | Medium | Weak internal linking between related features, and from service pages to pricing, process, portfolio and guides. | Fixed: "Works well with" links on every feature page; contextual links throughout; guides in the footer, mobile menu and home page. |
| 7 | Medium | Structured data: no FAQPage on pages with FAQs; SoftwareApplication had no feature list; no Article markup (no articles existed). | Fixed: FAQPage on the website design, SEO and platform pages (from visible FAQs only), featureList, Article and CollectionPage for guides. A test checks that every FAQ question in the JSON-LD is visible on the page. |
| 8 | Medium | Home title and description did not lead with the primary service. | Fixed: "Webvora \| Website design and business software for Singapore SMEs". |
| 9 | Low | Contact page sidebar had a meaningless H2 ("Webvora"). | Fixed: "Contact details". |
| 10 | Low | No web app manifest; main font not preloaded. | Fixed: `site.webmanifest`, `<link rel="preload">` for Manrope. |
| 11 | Low | The new wide comparison table was a scrollable region without keyboard access (axe). | Fixed: focusable labelled region. |
| 12 | Info | Production domain unknown. Canonicals, og:url and the robots.txt Sitemap line are omitted unless `SITE_URL` is set. | Correct by design. Set `SITE_URL` when the domain is confirmed. |
| 13 | Info | The price was shown as "$250" without a currency code, so `Offer` markup with `priceCurrency` was not added. | Fixed (10 Dec 2026): currency confirmed as SGD. The price now reads S$250/month everywhere, and the Webvora Complete Service on `/` and `/pricing/` carries an `Offer` (price 250, priceCurrency SGD, per month). |

## What was already correct (verified, not assumed)

- **Pages:** every page returns 200 with exactly one H1, a unique title (≤ 70 characters) and a unique description (50–170 characters). Verified by tests on 30 pages.
- **Social and canonical tags:** Open Graph and Twitter tags are on every page, with a 1200×630 share image. Canonical URLs are absolute and match the page URL when `SITE_URL` is set.
- **robots.txt and sitemap:** `robots.txt` allows everything. `sitemap.xml` lists every indexable page (30), is valid XML and matches the test page list. The 404 page is `noindex` and absent from the sitemap.
- **Navigation and links:** navigation is plain HTML links, crawlable without JavaScript. The link crawl found no broken internal links or assets. The only external link (pdpc.gov.sg) was checked and returns 200.
- **Images:**
  - all have alt text, with decorative images using empty alt;
  - they are served as responsive WebP with width and height set;
  - below-the-fold images are lazy-loaded, and the hero image is eager with `fetchpriority="high"`.
- **Layout and accessibility:** no horizontal overflow at desktop or mobile widths, no console errors, and no axe WCAG 2.1 AA violations.
- **Organization schema:** gives only `addressCountry: SG`. No LocalBusiness markup, no street address, phone number or email is invented.

## Lab performance (after changes)

Throttled mobile profile, local preview server. These are lab numbers only. Real Core Web Vitals come from Search Console field data after launch.

| Page | LCP | CLS | Resources (uncompressed) |
|---|---|---|---|
| / | 2.50 s | 0.000 | 257 KB |
| /website-design/ | 1.17 s | 0.000 | 157 KB |
| /business-platform/ | 1.95 s | 0.000 | 164 KB |
| /pricing/ | 1.04 s | 0.000 | 150 KB |
| /seo-services/ | 1.03 s | 0.000 | 149 KB |
| /guides/website-cost-singapore/ | 0.75 s | 0.000 | 115 KB |

The home page LCP is at the 2.5 s "good" boundary under heavy throttling. The likely causes are the hero fade-in animation and the size of the hero render (not profiled in detail). If field data later shows a problem, drop the fade on the hero heading or serve a smaller mobile hero.

## Not measurable yet

- indexing status, impressions, clicks and positions (need Search Console on the live domain);
- field Core Web Vitals (need real Chrome users);
- backlinks and brand mentions (none expected yet for a new domain);
- HTTPS (depends on the host; every link and asset is already root-relative).
