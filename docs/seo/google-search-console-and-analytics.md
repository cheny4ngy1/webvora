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
- **Lead event:** the WhatsApp widget sends a `generate_lead` event (method `WhatsApp`) when someone accepted analytics and presses "Send via WhatsApp". To count it as a conversion, mark `generate_lead` as a key event under Admin, then Events (it appears after the first one is recorded).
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

### 1. Decide on consent first

GA4 sets cookies and processes personal data, such as IP-derived location and device identifiers. Before installing it:

- decide whether to show a cookie-consent banner. One is recommended, and it is required for visitors from some jurisdictions;
- update `src/pages/privacy.astro` to say that Google Analytics is used, what it collects and how to opt out.

### 2. Create the property

1. Go to <https://analytics.google.com>, then **Admin**, then **Create**, then **Property**.
2. Set the time zone to **Singapore** and the currency to **SGD**.
3. Create a **Web** data stream for the domain.
4. Copy the **Measurement ID** (`G-XXXXXXXXXX`).

### 3. Add the tag to the site

The site has no analytics code yet. Add the Google tag to `<head>` in `src/layouts/Base.astro`, using your Measurement ID, and load it only after consent if you use a consent banner. Then rebuild and redeploy.

Recommended events to mark as **key events** in GA4, once the matching tracking is added:

- `generate_lead`: the contact form was successfully delivered. This is only possible once real delivery is enabled; see the README;
- clicks on "Book a consultation" buttons;
- clicks on `mailto:` and `tel:` links, once contact details are published.

### 4. Link GA4 and Search Console

In GA4, go to **Admin**, then **Product links**, then **Search Console links**, and link the property. The Search Console reports then appear under **Reports**, **Acquisition**.

### 5. Verify

- Open the site, then **GA4**, **Reports**, **Realtime**. Your visit should appear within a minute.
- If you added an Internal Traffic filter, exclude your own office IP address.

## Honest reporting rules

- Report only figures taken from Search Console or GA4 for the period stated.
- Don't promise or imply guaranteed rankings or traffic.
- If a data source isn't connected yet, say "not available" in the report rather than estimating.
