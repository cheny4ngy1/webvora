# Google Search Console and Google Analytics 4: set-up guide

This guide connects the Webvora website, once it is live on its real domain, to Google Search Console (search visibility) and Google Analytics 4 (visitor behaviour). Nothing here has been set up yet. All steps need the domain and a Google account owned by the business.

## Current status (10 December 2026)

Search Console is set up for the GitHub Pages address:

- **Property:** URL prefix `https://cheny4ngy1.github.io/webvora/`, owned by your Google account.
- **Verification:** HTML tag. The token is stored as `company.googleSiteVerification` in `src/data/site.ts`, and `src/layouts/Base.astro` outputs it on every page. Don't remove it, or the property becomes unverified.
- **Sitemap:** `https://cheny4ngy1.github.io/webvora/sitemap.xml` was submitted.

A sub-path site has no `robots.txt` that Google reads (it only reads `https://cheny4ngy1.github.io/robots.txt`), so the submitted sitemap is how Google finds the pages.

Google Analytics 4 is set up too:

- **Account and property:** account "Webvora", property "Webvora website" (Singapore time, SGD). There is one web stream for `https://cheny4ngy1.github.io/webvora`, with Measurement ID `G-NR6KC446E9`.
- **Account settings:** Google's optional data-sharing settings are off. Google signals and ad personalisation are turned off in the tag.
- **Consent:** GA loads only after a visitor clicks **Accept** in the cookie banner (`src/components/AnalyticsConsent.astro`). The choice is stored in the browser, and "Cookie settings" in the footer reopens the banner. Declining after accepting stops collection and deletes the `_ga` cookies. The Privacy policy describes this.
- **Search Console link (11 December 2026):** GA4 is linked to the Search Console property `https://cheny4ngy1.github.io/webvora/` through the "Webvora website" web stream (stream ID 16523167360). It was verified on both sides: GA4 Admin → Product links → Search Console links lists it, and Search Console Settings → Associations shows "Google Analytics GA4, Webvora website". The link only shares reporting data. It doesn't change the Measurement ID, the consent banner, the tracking events or the Search Console verification. The Search Console reports in GA4 (Reports → Acquisition) will only show data once Search Console has some.
- **Lead event:** the WhatsApp widget sends a `generate_lead` event (method `WhatsApp`) when someone accepted analytics and presses "Send via WhatsApp". `generate_lead` has **already been created as a GA4 key event** (Admin, then Events, then Key events), registered on 11 December 2026 with "Create with code" and no default value. It starts counting when the first enquiry from a consenting visitor arrives. No further set-up is needed.
- **Turning it off:** to remove analytics, set `gaMeasurementId` to `null` in `src/data/site.ts`.

When you move to your own domain, follow the steps below: add a Domain property and submit the new sitemap. Also change the GA web stream URL in GA, under Admin, then Data streams.

## Before you start

- The site is published on its final domain over HTTPS.
- It was built with `SITE_URL=https://your-domain` (see the README), so canonical URLs and the sitemap use the real domain.
- `https://your-domain/sitemap.xml` and `https://your-domain/robots.txt` both load.
- You can edit the domain's DNS records.

## Part 1: Google Search Console

### 1. Add a property

1. Go to <https://search.google.com/search-console> and sign in with the business Google account.
2. Choose **Add property**, then **Domain**, and enter the bare domain (for example `yourdomain.sg`). A Domain property covers `www`, non-`www`, `http` and `https` together.

### 2. Verify ownership

1. Google shows a TXT record such as `google-site-verification=…`.
2. Add it as a TXT record at your DNS provider, on the root of the domain.
3. Return to Search Console and choose **Verify**. DNS changes can take from a few minutes to a day.

If you can't edit DNS, add a **URL-prefix** property instead and verify with the HTML tag method. Add the `<meta name="google-site-verification" …>` tag inside `<head>` in `src/layouts/Base.astro`, rebuild and redeploy.

### 3. Submit the sitemap

1. Open **Indexing**, then **Sitemaps**.
2. Enter `sitemap.xml` and choose **Submit**.
3. The status should become "Success", with the number of discovered pages matching the sitemap (30 at the time of writing).

### 4. Request indexing for key pages (optional)

Use **URL inspection** on the home page, `/website-design/`, `/business-platform/`, `/pricing/` and `/seo-services/`, then **Request indexing**. This only speeds up discovery. It doesn't guarantee indexing or rankings.

### 5. What to check each month

| Report | What to look at |
| --- | --- |
| Performance, Search results | Clicks, impressions, average CTR, average position; top queries and pages |
| Indexing, Pages | Indexed vs not indexed, and the reasons for any errors |
| Experience, Core Web Vitals | Any URLs flagged as "Poor" or "Needs improvement" |
| Security & Manual actions | Should be empty |
| Links | Top linking sites and most linked pages |

Copy the figures into the monthly report template (`monthly-seo-report-template.md`).

## Part 2: Google Analytics 4

GA4 is already set up (see "Current status" above), so there's nothing to install. These are the checks to repeat after changing the tracking code, or after moving to your own domain.

### Check consent still works

1. Open the site in a private window. The cookie banner appears, and the browser's network tab shows no request to `googletagmanager.com`.
2. Click **Decline**, then reload. Still no Google requests.
3. Use **Cookie settings** in the footer, then click **Accept**. A request to `googletagmanager.com/gtag/js?id=G-NR6KC446E9` and a `google-analytics.com/g/collect` request appear.
4. The automated tests in `tests/analytics.spec.ts` check steps 1 to 3 on every deployment.

### Check the lead event

After accepting analytics, open the WhatsApp widget, fill it in and press **Send via WhatsApp**. In **GA4**, then **Reports**, then **Realtime**, a `generate_lead` event should appear within a minute or so. It is already a key event.

### Link GA4 and Search Console

In GA4, go to **Admin**, then **Product links**, then **Search Console links**, and link the property to `https://cheny4ngy1.github.io/webvora/`. The Search Console reports then appear under **Reports**, then **Acquisition**. This was done on 11 December 2026 (see "Current status"). To check it, open that page and look for the link row. To remove it, open the row and choose **Delete**.

### When you move to your own domain

1. Change the web stream URL under **Admin**, then **Data streams**. The Measurement ID stays the same.
2. Link the new Search Console property as well.

## Honest reporting rules

- Report only figures taken from Search Console or GA4 for the period stated.
- Don't promise or imply guaranteed rankings or traffic.
- If a data source isn't connected yet, say "not available" in the report rather than estimating.
