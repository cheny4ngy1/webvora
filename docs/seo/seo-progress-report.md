# SEO progress report

**Date:** 11 December 2026. **Site:** https://cheny4ngy1.github.io/webvora/ (GitHub Pages, live since 10 December 2026).

This report records what was researched, changed and measured. It contains no estimated search volumes, rankings or traffic, because none are known yet.

## 1. Research

- **Google autocomplete (region Singapore), 28 seed phrases.** Recorded in `keyword-strategy.md`, with a source and confidence for every keyword.
- **Live searches** for booking systems, monthly website plans and industry website design. Recorded with URLs in `competitor-analysis.md` (11 December update).
- **Official sources checked** for the facts used in new content: NEA cleaning business licence, NEA vector control operator registration, the HDB Directory of Renovation Contractors, the PSG grant (Enterprise Singapore and GoBusiness), and the PDPC NRIC guidelines.
- **Not used:** Google Keyword Planner (needs an Ads account), paid SEO tools, and Google Trends (too little data for these phrases).

## 2. On-page improvements

- An audit of all 32 built pages found unique titles and meta descriptions, one H1 per page, canonical URLs, Open Graph tags and JSON-LD on every page.
- Demonstration-site images now have descriptive alt text, which keeps the "fictional business" label.
- New internal links:
  - `/website-design/` links to the industry guide;
  - the cost guide links to the booking guide;
  - the new guides link to the relevant service, feature, portfolio and pricing pages;
  - the guides index and "More guides" sidebar list them automatically.

## 3. New and improved content

- **New:** `/guides/website-booking-enquiry-system/`. It compares enquiry forms, booking requests and instant booking; covers form fields, PDPA and NRIC, follow-up, standalone and built-in tools, and questions to ask. It states plainly that Webvora works from confirmed requests, not instant self-booking.
- **New:** `/guides/service-business-website-by-industry/`. Covers pages, trust signals and forms for cleaning, pest control, flooring, renovation, aircon and repairs, car workshops and clinics, citing NEA and HDB requirements. One substantial guide was chosen over seven thin industry pages.
- **Improved:** `/guides/website-cost-singapore/` has a new "Can a grant help pay for it?" section. It gives factual PSG information with an official link, and states that Webvora's plan is not presented as grant-supported.

## 4. Technical

- The build passes. The Playwright suite passes: 111 passed and 5 skipped, on desktop and Pixel 7, including the axe accessibility checks.
- The GitHub Pages check passes under `/webvora/`: 32 pages and 67 linked URLs. The checker now compares the sitemap with the number of built pages, rather than a hard-coded count.
- **Lab performance** was measured on the live site with `scripts/perf.mjs` (Pixel 7, 4x CPU slowdown, about 1.6 Mbps). These are lab numbers, not field Core Web Vitals:

| Page | LCP | CLS | Resources |
|---|---|---|---|
| `/` | 2.52 s | 0.000 | 289 KB |
| `/website-design/` | 2.12 s | 0.000 | 195 KB |
| `/business-platform/` | 2.12 s | 0.000 | 188 KB |
| `/pricing/` | 1.03 s | 0.000 | 174 KB |
| `/seo-services/` | 1.98 s | 0.000 | 173 KB |
| `/guides/website-cost-singapore/` | 0.89 s | 0.000 | 140 KB |

Field Core Web Vitals will only appear in Search Console once Chrome users generate enough data.

## 5. Search Console and Analytics

- **Sitemap:**
  - status "Couldn't fetch", with no "last read" date;
  - the live sitemap returns 200 `application/xml` with valid XML, and Google's live URL test reports the pages as available and indexable;
  - this is consistent with a new property not yet processed by Google; no fault was found on the site;
  - the sitemap was resubmitted on 11 December 2026.
- **Indexing:** all pages were "URL is unknown to Google". Indexing was requested once each, on 11 December 2026, for:
  - home;
  - `/website-design/`;
  - `/pricing/`;
  - `/business-platform/`;
  - `/contact/`;
  - both new guides.

  Two requests first returned a temporary "try again later" error and succeeded on retry. Don't request these pages again; it doesn't change their queue position.
- **Performance data:** none yet.
- **GA4:**
  - the `generate_lead` key event exists;
  - the consent behaviour is unchanged and was tested live on desktop and mobile: no Google requests load before consent or after Decline;
  - GA4 is linked to Search Console (done later on 11 December 2026; see the update below).

## 6. Local SEO and authority

See `local-seo-and-authority.md`. Nothing external was created or sent. Items that need you:

- the Google Business Profile, and only if Webvora is eligible;
- your legal name, UEN and business email;
- your own domain;
- directory profiles, once there are real projects.

## 7. What to monitor (30 to 90 days)

- **Weekly, for the first month:** Search Console, Pages (indexed count) and Sitemaps (status should change to "Success").
- **After 30 days:** Search Console, Performance. Check queries and impressions for the new guides, and compare them with the keyword map.
- **Monthly:** GA4 `generate_lead` events, the source of enquiries, and the template in `monthly-seo-report-template.md`.
- **At 60 to 90 days:** if an industry section earns impressions, consider giving it its own page, but only with real content or a real project.

## Update, 11 December 2026 (competitive strategy pass)

The full plan is in `competitive-ranking-strategy.md`. The tracking sheet is `seo-monitoring.csv`.

**Research:**

- Six more competitors and competitor types were reviewed from their own pages, bringing the total to 13:
  - Page One Singapore, Incentro and Creativeans;
  - D'Marketing package detail and MyRepublic tier detail;
  - booking and CRM software.
- Prices are recorded only where shown. Sources are in `competitor-analysis.md`.
- Google Trends wasn't used, because these phrases are too specific for useful data.

**Pages:**

- `/guides/website-cost-singapore/` has a new "Comparing the cost over three years" section. It uses prices published by one Singapore agency, a maintenance range from a published guide, and Webvora's S$250/month (S$9,000 over three years). It states openly that a one-off package is usually cheaper on cash alone.
- `/business-platform/` has a new "Booking app, CRM or Webvora?" comparison. It says Webvora doesn't offer instant self-booking, invoicing or online payments.
- Comparison keywords were added to the keyword map. No new standalone pages were created, because each candidate topic was already covered by an existing page.

**Search Console:** the Performance report still reads "Processing data, please check again in a day or so". There are no queries, impressions, clicks or positions yet. Indexing was requested once for the updated cost guide, which hadn't been requested before. No other page was requested again.

**Tests:** the build passes, with 111 tests passed and 5 skipped. Live checks were done after the deploy (see the final report in the chat).

## Update, 11 December 2026: GA4 and Search Console linked

- **Link created:** in GA4 under Admin → Product links → Search Console links. It connects the property `https://cheny4ngy1.github.io/webvora/` (URL prefix) to the "Webvora website" web stream (stream ID 16523167360).
- **Verified on both sides:**
  - the GA4 links table lists it, dated 11 Dec 2026;
  - Search Console Settings → Associations shows "Google Analytics GA4, Webvora website", with no pending requests.
- **Unchanged:** the Measurement ID `G-NR6KC446E9`, the consent banner, the `generate_lead` key event and the Search Console HTML-tag verification.
- **Data:** the Search Console reports in GA4 stay empty until Search Console itself has performance data, which is still "Processing data". The GA4 Home page also still showed "No data received from your website yet", even though the live tests (with consent given) sent hits that day. GA4 can take up to 24 to 48 hours to show the first data. Check Realtime or Home again after that.
