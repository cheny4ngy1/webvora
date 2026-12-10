# Webvora website

The public marketing website for Webvora, a Singapore company that designs websites and provides a business management dashboard for small businesses.

This project is separate from the Webvora Dashboard application. It doesn't connect to any database, and it doesn't send email, SMS or WhatsApp messages.

- **Framework:** [Astro](https://astro.build) 7 (static output), TypeScript (strict)
- **Styling:** Tailwind CSS 4 (`src/styles/global.css` holds the design tokens and shared component classes)
- **Fonts:** Manrope and Instrument Serif, self-hosted through `@fontsource` (no third-party font requests)
- **Images:** rendered in Blender 5.3 from procedural scenes (`scripts/blender/scenes.py`), optimised at build time by `astro:assets`
- **Tests:** Playwright (desktop and mobile) with axe-core accessibility checks

## Running locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev        # http://127.0.0.1:4321/
```

## Building

```bash
npm run build      # runs `astro check` (TypeScript) and then the production build into dist/
npm run preview    # serves dist/ at http://127.0.0.1:4322/
```

`dist/` is a plain static site: every page is an `index.html` inside its own folder, so any static host can serve it.

## Testing

```bash
npx playwright install chromium   # first time only
SITE_URL=https://www.example.com npm run build
npm test
```

The tests build-check against `https://www.example.com` as a stand-in domain. Nothing is sent to it, because the tests block every non-local request. The tests cover:

- every page: status 200, one `<h1>`, title and description length, canonical and Open Graph tags, structured data, heading order, image alt text, horizontal overflow on mobile, axe WCAG 2.1 AA checks and console errors;
- an internal link and asset crawl, the sitemap, robots.txt and the 404 page;
- desktop and mobile navigation, including the mobile menu's keyboard behaviour;
- the dashboard showcase tabs;
- honest feature statuses and no invented pricing terms;
- contact form validation, and proof that the form never claims a message was sent when no delivery service is connected.

## Project structure

```
src/
  data/site.ts          Company details, the plan, features, services, FAQs, navigation. Edit content here first.
  data/portfolio.ts     The three demonstration projects (fictional businesses).
  data/seo.ts           Page FAQs, industry notes, related features and the guides list.
  lib/schema.ts         Structured-data helpers (FAQPage from visible FAQs).
  layouts/Guide.astro   Layout for guide articles (Article schema, dates, related guides).
  pages/guides/         The guides index and one file per guide.
  lib/contact.ts        Contact form validation and message formatting (shared by the page script and tests).
  layouts/Base.astro    <head>, SEO tags, JSON-LD, header, footer, scroll-reveal script.
  components/           Header, Footer, pricing card, feature grid, FAQ list, etc.
  components/mockups/   HTML mock-ups of the dashboard, demo websites and the job request form.
  pages/                One file per route. business-platform/[slug] and portfolio/[slug] are generated from the data files.
  pages/sitemap.xml.ts  The sitemap's page list. Add new pages here.
  pages/robots.txt.ts
  assets/renders/       Blender renders used on the site.
public/                 Favicon, app icons and the social share image (og-webvora.jpg).
scripts/                Asset tooling (Blender scenes, icon and share-image generators). Not part of the site.
docs/seo/               Search Console and GA4 guide, and the monthly SEO report template.
tests/                  Playwright tests.
```

## Editing business information

Everything a visitor reads about the company comes from `src/data/site.ts`.

- `company`: the name, tagline, description and location. These fields are deliberately `null` until real values exist:
  - `email`, `phone`, `whatsapp`: when set, they appear on the contact page and in the footer, and the contact form offers a "send by email" link.
  - `legalName`, `uen`: shown in the footer and the legal pages once set.
- `company.legalUpdated`: the "last updated" date on the privacy policy and terms. Change it whenever those pages change.
- `nav`: the main navigation.
- `faqs`: questions and answers. They also feed the FAQPage structured data.

The privacy policy (`src/pages/privacy.astro`) and terms (`src/pages/terms.astro`) are plain-language starting points. **Have them reviewed by a qualified professional before launch.**

## Editing pricing and services

- `plan` in `src/data/site.ts` holds the price: `price: 250`, `currency: 'SGD'`, `priceLabel: 'S$250'` (amount only) and `pricePerPeriod: 'S$250/month'` (use this in text). It also holds the billing period and the summary. The pricing and home pages publish this as a Schema.org `Offer` (`src/lib/schema.ts` → `planOffer`); a test checks that the markup matches the visible price.
  - `setupFee` and `minimumTerm` are `null` on purpose. The site says these are confirmed in writing before work starts. Fill them in only once they are decided, then update the pricing page and FAQ wording.
- `websiteServices`, `careServices` and `seoServices` list what's included.
- `features` is the ten dashboard features. Each one has a `status`:
  - `available`: works in the dashboard today;
  - `provider`: needs a connected email, SMS or WhatsApp provider before it can send anything;
  - `development`: not ready yet.

  Keep these statuses honest. The tests check that the site never claims connected messaging or AI services.
- `inDevelopment` and `providerIntegrations` drive the "honest status" section on the platform page.

## Images

| File | What it is | How to change it |
| --- | --- | --- |
| `src/assets/renders/hero.png` | Laptop and phone showing the dashboard and job request form | Re-render the `devices` scene (below) |
| `src/assets/renders/floor.jpg`, `floor-detail.jpg` | Flooring demo imagery | `floor` and `floor-detail` scenes |
| `src/assets/renders/physio.jpg` | Physio demo imagery | `physio` scene |
| `src/assets/renders/cleaning.jpg` | Cleaning demo imagery | `cleaning` scene |
| `public/og-webvora.jpg` | 1200×630 social share image | `node scripts/og.mjs` |
| `public/apple-touch-icon.png`, `icon-512.png` | App icons | `node scripts/icons.mjs` |

To re-render a scene with Blender 5.3:

```bash
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup \
  --python scripts/blender/scenes.py -- floor src/assets/renders/floor.jpg 256
```

The `devices` scene shows real screenshots of the mock-ups. To refresh them:

1. Run `npm run dev`.
2. Run `node scripts/capture.mjs`. It writes `scripts/.capture/screen.png` and `phone.png`.
3. Render the scene:
   ```bash
   blender -b --factory-startup --python scripts/blender/scenes.py -- devices scripts/.preview/hero.png 256 \
     --screen scripts/.capture/screen.png --phone scripts/.capture/phone.png
   ```
4. Run `node scripts/soften-shadow.mjs`, then crop to the content.

To use real photography instead, put the photo in `src/assets/` and import it in place of the render. `<Image>` handles resizing and modern formats.

## Setting the domain

The site doesn't assume a domain. When you have one, set `SITE_URL` at build time:

```bash
SITE_URL=https://www.yourdomain.sg npm run build
```

With `SITE_URL` set, every page gets a canonical URL and absolute `og:url` and `og:image` tags, the sitemap uses the real domain, and `robots.txt` includes the `Sitemap:` line. Without it, those tags are left out rather than pointing at a wrong address.

## Publishing

This project has not been deployed anywhere. To publish it:

1. Choose a static host, for example Cloudflare Pages, Netlify, Vercel or any web server.
2. Set the build command to `npm run build`, the output directory to `dist`, and the environment variable `SITE_URL` to your domain.
3. Point your domain's DNS at the host and enable HTTPS.
4. Make `404.html` the not-found page. Most static hosts do this automatically.
5. Check `https://yourdomain/robots.txt` and `https://yourdomain/sitemap.xml`.
6. Follow `docs/seo/google-search-console-and-analytics.md` to verify the site with Google and submit the sitemap.

### GitHub Pages (prepared, not yet deployed)

`.github/workflows/deploy-pages.yml` builds, tests and deploys the site whenever `main` is pushed, and can also be run by hand. It has three jobs:

1. **test:** `astro check`, a production build and the Playwright suite.
2. **build:** builds for the real Pages address and runs `scripts/check-pages.mjs`.
3. **deploy:** publishes `dist/` with `actions/deploy-pages`.

The public address is read from the repository's Pages settings: `https://<user>.github.io/<repo>/` for a project site, or your custom domain once you add one. If that address has a path (a project site), it becomes Astro's `base`:

- `src/middleware.ts` prefixes every root-relative link in the HTML;
- `src/lib/paths.ts` builds canonical, Open Graph, JSON-LD, sitemap and robots.txt URLs.

You can keep writing internal links as `/pricing/`. To override the address, set a repository variable called `SITE_URL`.

To check a Pages build locally:

```bash
SITE_URL=https://<user>.github.io/<repo> npm run build
npm run check:pages -- https://<user>.github.io/<repo>
```

This serves `dist/` the way GitHub Pages does. It crawls all 30 pages and checks:

- every link and asset;
- canonical, `og:url` and `og:image`;
- JSON-LD URLs and the S$250/month SGD Offer;
- the sitemap, robots.txt and the web manifest;
- the trailing-slash redirect and the 404 page.

Note: on a project site, `robots.txt` lives at `/<repo>/robots.txt`, where search engines don't look for it. Submit the sitemap in Search Console instead. With a custom domain or a `<user>.github.io` repository, robots.txt sits at the domain root and works normally.

## Enabling real contact delivery

Today the contact form:

- validates every field in the browser;
- has a hidden honeypot field for simple bots;
- when no endpoint is configured, **does not send anything**. It tells the visitor so, shows them their composed message to copy, and offers an email link if `company.email` is set.

To deliver enquiries:

1. Choose a form backend or write your own serverless function. Examples: a Cloudflare Worker or Netlify Function that emails you through a transactional email provider, or a hosted form service.
2. The endpoint receives a `POST` with a JSON body:
   ```json
   { "name": "", "business": "", "email": "", "phone": "", "industry": "", "interests": [], "message": "", "consent": true }
   ```
   The page drops submissions that fill the hidden honeypot field. Bots can post to the endpoint directly, so the server needs its own protection.
3. On the server:
   - **validate again** using the same rules as `src/lib/contact.ts`;
   - add rate limiting and spam protection (for example Cloudflare Turnstile);
   - keep secrets (API keys) only on the server.
4. Return a 2xx status on success and anything else on failure. The page shows "received" only for a 2xx response, and a clear error otherwise.
5. Set `PUBLIC_CONTACT_ENDPOINT=https://…` at build time and rebuild.
6. Update the privacy policy to name the service that processes enquiries.

## SEO

Each page has:

- a unique title and description, and Open Graph and Twitter tags;
- JSON-LD structured data: Organization and BreadcrumbList on every page; Service, SoftwareApplication, HowTo and FAQPage where relevant;
- semantic headings, alt text and fast static HTML.

`sitemap.xml` and `robots.txt` are generated at build time.

See `docs/seo/` for:

- the SEO audit (`seo-audit.md`);
- competitor research (`competitor-analysis.md`);
- the keyword strategy and keyword-to-page map (`keyword-strategy.md`);
- the implementation report (`implementation-report.md`);
- the Search Console and GA4 set-up guide;
- the monthly report template.

To add a guide:

1. Add an entry to `guides` in `src/data/seo.ts`.
2. Create `src/pages/guides/<slug>.astro` using the `Guide` layout.
3. Add the path to `PAGES` in `tests/fixtures.ts`.

The sitemap picks it up automatically. Check `keyword-strategy.md` first so two pages don't target the same search.

To measure lab performance, run `npm run preview` and then `node scripts/perf.mjs`. No analytics script is installed yet, because one needs a GA4 property ID and a cookie-consent decision first.
