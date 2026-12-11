# SEO implementation report

**Date:** 10 December 2026
**Related documents:**
- `seo-audit.md`: what was wrong;
- `competitor-analysis.md`: competitor evidence;
- `keyword-strategy.md`: keywords and the page map;
- `google-search-console-and-analytics.md`: set-up steps;
- `monthly-seo-report-template.md` and `.csv`: monthly reporting.

## What was changed

### On-page

- **Keyword-bearing H1s, visually unchanged.** The eyebrow label is now part of the H1 on the home, website design, SEO services, business platform and pricing pages. This uses a new `eyebrowInH1` option in `src/components/PageHero.astro`; on the home page, the pill sits inside the H1. For example: "Website design in Singapore: A website designed to bring in real enquiries."
- **Titles and descriptions.**
  - Home: "Webvora | Website design and business software for Singapore SMEs".
  - The descriptions of the home, website design and business platform pages now lead with their primary search intent.
  - All ten feature pages have new titles and descriptions (`src/data/site.ts`).
  - About has a descriptive title.
- **Website design page.**
  - The lead paragraph now mentions the dashboard.
  - New sections: "Website design for Singapore service businesses" (six industries); "Professional website design or a DIY builder?" (an accessible comparison table); five website design FAQs, with FAQPage markup.
  - A richer call to action.
- **SEO services page.** New sections: a five-step SEO process, "Be found by customers near you" (local SEO), and five SEO FAQs (including "can you guarantee rankings?" and "do you buy backlinks?"), with FAQPage markup.
- **Business platform page.** A new "Why one platform" section, four platform FAQs that state the limits honestly (team invitations in development, messaging needs a provider, no external AI), FAQPage markup, and a `featureList` limited to features with status `available`.
- **Feature pages.** Each gained a "Works well with" section linking three related features, and an "Included in Webvora Complete" box linking to pricing and website design.
- **About page.** A new "What you can expect from us" section: demonstration projects are labelled as fictional, feature statuses are honest, there are no ranking guarantees, and the price is one plan. It also links the main service pages.
- **Pricing page.** Links to the cost guide.
- **Contact page.** The sidebar heading is now "Contact details".

### New content: guides

There is a `/guides/` index plus three original articles (layout: `src/layouts/Guide.astro`; data: `src/data/seo.ts`):

1. `/guides/website-cost-singapore/`: How much does a business website cost in Singapore? Market prices are summarised only from figures seen on competitors' own pages in December 2026, and are labelled as advertised starting prices.
2. `/guides/small-business-website-checklist/`: What should a small business website include? It includes general PDPA guidance with a link to the PDPC.
3. `/guides/website-design-and-seo/`: Website design and SEO, how they work together.

The guides are linked from the home page, footer, mobile menu, the website design, SEO and pricing pages, and from each other. Each guide has Article structured data, `og:type=article`, a visible updated date and a reading time.

### Technical

- **Structured data.**
  - Pages with FAQs carry FAQPage markup built from the visible FAQs (`src/lib/schema.ts`).
  - Guides carry Article markup; the guides index carries CollectionPage.
  - SoftwareApplication now has a `featureList`.
  - Organization is unchanged: name, description, logo and URL when `SITE_URL` is set, and `addressCountry: SG` only.
- **Head tags.** Added `site.webmanifest`, a font preload for Manrope, and an `ogType` option in `Base.astro`.
- **Sitemap.** `sitemap.xml` now includes the four guide URLs (30 URLs in total).
- **Accessibility.** The scrollable comparison table is a focusable, labelled region.
- **Letter-spacing fix.** Display headings keep their own letter-spacing when nested inside an H1. This fixed the home headline wrapping onto three lines.
- **Performance script.** `scripts/perf.mjs` measures lab LCP and CLS on a throttled mobile profile.

### Tests added

- `tests/site.spec.ts`:
  - every page has exactly one JSON-LD block;
  - every FAQPage question appears in the visible page text;
  - no LocalBusiness markup is used;
  - Article headlines match the H1;
  - guides are listed, linked and marked up as articles;
  - external links are allow-listed: only `https://www.pdpc.gov.sg`, which was checked by hand and returns 200.
- `tests/fixtures.ts`: the four guide paths were added, so every guide goes through the full per-page SEO, accessibility, overflow and console checks.

## Results

- **Type checks and build:** `astro check` reports 0 errors, warnings or hints. The production build produces 31 HTML files (30 indexable pages plus the 404).
- **Playwright:** 84 passed and 4 skipped (intentionally single-device) across desktop (1440×900) and mobile (Pixel 7). There were 0 failures.
- **Sitemap and robots.txt:** `sitemap.xml` parses as valid XML with 30 URLs. `robots.txt` includes the `Sitemap:` line only when `SITE_URL` is set.
- **Canonical behaviour:**
  - with `SITE_URL` set, every page has an absolute canonical and og:url;
  - without it, they are omitted (checked on the dev server).
- **Visual check:** in Chrome at 1440×900, the home, website design, a guide and a feature page all match the existing design. Mobile layouts are covered by the Playwright mobile project: no overflow, no axe violations.
- **Lab performance:** see the table in `seo-audit.md`. CLS is 0 on every page measured, and LCP is between 0.75 s and 2.5 s under heavy throttling.

## Not done, on purpose

- **No LocalBusiness markup, address, phone or email.** None are confirmed.
- **No setup-fee, contract-term or discount markup.** None are confirmed. Offer markup for S$250/month was added later; see the update at the end.
- **No location pages or thin industry landing pages.**
- **No testimonials, client results, awards or years of experience.** None exist to cite.
- **No grant (PSG/EDG) mentions.** Webvora's eligibility is not confirmed.
- **No analytics script installed.** It needs a GA4 Measurement ID and a consent decision first.

## What still needs the real production domain

1. Build with `SITE_URL=https://your-domain` (see the README). This generates:
   - canonical URLs and og:url;
   - absolute og:image URLs;
   - absolute JSON-LD URLs (Organization url and logo, WebSite, Article `mainEntityOfPage`);
   - sitemap URLs;
   - the `Sitemap:` line in robots.txt.
2. Serve the site over HTTPS. Redirect `http://` to `https://`, and choose one host (`www` or bare domain) and redirect the other to it.
3. Make sure URLs without a trailing slash redirect to the version with one. The site uses `trailingSlash: 'always'`, and most static hosts handle this automatically.
4. Serve `404.html` for unknown URLs with a real 404 status code.

## What needs Google Search Console

- Verify the domain and submit `sitemap.xml`.
- Request indexing for the home page, `/website-design/`, `/business-platform/`, `/pricing/`, `/seo-services/` and the three guides.
- Monitor indexing, the queries that bring impressions, CTR by page, and field Core Web Vitals.
- Use real query data to adjust titles, descriptions and the keyword map.

## What needs Google Analytics 4

- A Measurement ID, a cookie-consent decision and a privacy policy update before installing the tag.
- Track key events: successful contact form delivery (`generate_lead`, once delivery is connected) and clicks on the consultation buttons.
- Link GA4 to Search Console. Done on 11 December 2026.

## Recommended next SEO actions

1. **Confirm the domain, then deploy and verify it in Search Console.** Nothing can be indexed until this happens.
2. **Confirm the business details:** email, phone, legal name and UEN. Add them to `src/data/site.ts`; they appear in the footer, the contact page and the Organization schema automatically.
3. **Connect real contact delivery,** so enquiries from organic traffic actually arrive (see the README).
4. **Create a Google Business Profile for Webvora itself, only if it is eligible.** Google requires in-person contact with customers at a location or in a service area. A real business must create and verify it. Never create a fake profile.
5. **Build trust honestly:**
   - add real projects to the portfolio once client work exists (with permission);
   - ask real clients for Google reviews;
   - claim accurate free profiles on directories (Clutch, GoodFirms, DesignRush) once they can be filled honestly.
6. **Review Search Console after 4–8 weeks.** Expand the pages that earn impressions, and write the next guide from the list in `keyword-strategy.md` only if the data supports it.
7. **Do a monthly report** with `monthly-seo-report-template.md`, using real data only.

## Update, 10 December 2026: price currency confirmed

The price is confirmed as **S$250 per month (SGD)**.

- **Central data (`src/data/site.ts`).** `plan` now has `currency: 'SGD'`, `priceLabel: 'S$250'` (the amount on its own, shown on the pricing card next to "/month per business") and `pricePerPeriod: 'S$250/month'`. Every price written in text now reads S$250/month:
  - the home hero and pricing section, the pricing page H1, title and description;
  - the home meta description;
  - the About, Terms, Website design and feature pages;
  - the FAQ answers and the FAQ page description;
  - the cost guide;
  - the social share image.
- **Structured data.** The Service node for Webvora Complete, on `/` and `/pricing/` only, now carries an `Offer`:
  - price 250 and priceCurrency SGD;
  - a `UnitPriceSpecification` per month (`unitCode: MON`);
  - eligible region Singapore;
  - the pricing page URL.

  The offer isn't added to the website design or feature pages, because those describe parts of the plan, not the offer itself. No setup fee, contract term or discount is marked up.
- **Test.** A new test checks every page: no "$250" appears without the currency; the plan Offer appears only on `/` and `/pricing/`; and wherever it appears, it matches the visible "S$250/month".
