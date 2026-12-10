# Local SEO and authority opportunities

**Date:** 11 December 2026

This document lists legitimate ways for Webvora to become more relevant to Singapore searches and to build authority. **Nothing here has been done externally.** No accounts were created, no listings submitted, no messages sent and no links bought. Every item that needs real business details is marked **Needs you**.

## What's already in place on the website

- Every page targets Singapore explicitly (titles, copy and `inLanguage: en-SG` on guides). The Organization schema has `areaServed: Singapore` and `addressCountry: SG`, but **no street address**, because Webvora has no confirmed premises.
- The phone number (+65 8710 5666) is shown and click-to-call, and it is in the Organization schema.
- The guides cite Singapore-specific rules (NEA, HDB, PDPC, PSG), with links to the official sources.
- Search Console is verified and the sitemap is submitted. GA4 runs with consent.

## Local SEO

| Opportunity | Why | Status |
|---|---|---|
| **Google Business Profile for Webvora** | The main local listing on Google Search and Maps | **Needs you.** Google only allows a profile for a business that has in-person contact with customers, at its address or by visiting them in a service area. If Webvora meets customers in person, create the profile as a **service-area business** with the address hidden, using the real registered business name. If it works only online, it's **not eligible**; don't create one. Never use a virtual office or a fake address. |
| Business name, phone and website consistent everywhere | Search engines cross-check them | The website is consistent. Use exactly "Webvora", "+65 8710 5666" and the site URL in any future listing. |
| Registered business details (legal name, UEN) on the website | Trust, and the PDPA contact point | **Needs you.** Add `legalName` and `uen` to `src/data/site.ts`. They then appear in the footer, the legal pages and the schema. |
| Business email address | Many directories and customers expect one | **Needs you.** Set `email` in `src/data/site.ts`. |
| Own domain (for example a `.sg` or `.com.sg`) | A `github.io` sub-path site can't use its own robots.txt, and looks less established | **Needs you** (purchase). See `google-search-console-and-analytics.md` for the move. |
| LocalBusiness or ProfessionalService schema with an address | Only valid with a real address customers can visit | **Not done on purpose.** Organization schema is the accurate choice without premises. |

## Authority and visibility

These are free and legitimate. Each needs a person to create an account or submit content, so all are **Needs you**.

| Opportunity | What to do | When |
|---|---|---|
| **Clutch, GoodFirms, DesignRush profiles** | Free agency profiles. Clutch has Singapore web-designer category pages. Fill them only with true information: services, the S$250/month price, the website link. Clutch reviews come from real clients it verifies. | Once there's at least one real client project |
| **Real portfolio projects** | Replace or join the three fictional demos with real client work, with each client's permission | As soon as client work exists |
| **Google reviews** | Ask real clients for a review on the Google Business Profile. Never offer incentives or post your own. | After the profile exists |
| **Client website credits** | A small "Website by Webvora" footer link on client sites, only with the client's agreement | Each client launch |
| **Industry and business associations** | Membership directories of associations you actually join, for example the Singapore Business Federation or SME associations | If and when you join |
| **Useful-resource mentions** | The guides cite official sources. Writers of Singapore SME resource pages may link to a practical guide, such as the booking-system or industry guide. | Ongoing, by outreach (below) |
| **Guest articles** | Offer an original article on SME websites or enquiry handling to Singapore business blogs or newsletters, with no paid placement | Ongoing |
| **GoBusiness or PSG listing** | Only if Webvora becomes a real pre-approved vendor; that's Enterprise Singapore's process | Not applicable unless approved |

**Not to do:** buy links, use private blog networks, submit to spam directories, swap links in bulk, post fake reviews, or create profiles on behalf of clients without their permission.

## Draft outreach messages (not sent)

These are templates for you to adapt and send yourself, if you choose to.

### 1. Suggesting a guide as a resource

> Subject: A practical resource for your SME readers
>
> Hi [name],
>
> I read your article on [topic] and found it useful. We recently published a plain-English guide for Singapore service businesses on [choosing an online booking and enquiry system / what a website needs for cleaning, pest control and renovation businesses], which covers [one specific point, e.g. the NEA and HDB requirements worth showing on a website].
>
> If you think it would help your readers, here it is: [URL]. No obligation, and thanks for the work you put into [publication].
>
> [Your name], Webvora, +65 8710 5666

### 2. Offering a guest article

> Subject: Article idea: how small service businesses lose enquiries (and how to stop it)
>
> Hi [name],
>
> I'm [name] from Webvora, a Singapore company that builds websites with an enquiry and booking dashboard for service businesses. I'd like to offer an original article for [publication] on [topic]: practical, non-promotional and specific to Singapore. A possible outline:
>
> 1. [point]
> 2. [point]
> 3. [point]
>
> Happy to adapt it to your guidelines. Would this interest you?
>
> [Your name]

### 3. Asking a client for a review (only real clients)

> Hi [client], thank you again for working with us on your website. If you're happy with it, a short Google review would really help other business owners find us: [review link]. There's no obligation, and honest feedback is always welcome.
