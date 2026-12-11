/**
 * Page-specific SEO content: FAQs for the main service pages, industry notes, related features and the guides list.
 * Keep it consistent with src/data/site.ts. Never add claims about results, clients or integrations that don't exist.
 */
export type Faq = { q: string; a: string }

export const websiteDesignFaqs: Faq[] = [
  { q: 'How is a Webvora website different from a DIY website builder?', a: 'A website builder gives you the tools and leaves the design, writing, SEO set-up and upkeep to you. We design the website for your business, write the service content with you, host and maintain it, and connect its forms to your own business dashboard, so enquiries and job requests don’t get lost in an inbox.' },
  { q: 'Do you write the content for my website?', a: 'We write clear service content with you. You know your business, so we’ll ask about your services, the areas you cover and the questions customers usually ask, and turn that into pages that are easy to read and easy for Google to understand.' },
  { q: 'Can I keep my existing domain name?', a: 'Yes. If you already own a domain, we’ll point it at your new website when it launches. If you don’t have one yet, we can advise you on choosing one. It should be registered in your business’s own name, so it always stays yours.' },
  { q: 'Will my website work well on mobile phones?', a: 'Yes. Every page is designed for small screens first, with readable text, large buttons and a quick way to call, message or send a request, and then checked on tablets and desktops.' },
  { q: 'How much does a website cost with Webvora?', a: 'Webvora Complete is S$250/month per business and covers your website, hosting, maintenance and the business dashboard. Any one-time costs and the length of your agreement are confirmed with you in writing before work starts.' },
]

export const seoFaqs: Faq[] = [
  { q: 'Is SEO included in the S$250/month plan?', a: 'SEO foundations are included with every Webvora website: a clean page structure, unique titles and descriptions, fast-loading images, an XML sitemap and accurate structured data. Ongoing SEO work, such as keyword research, new content and monthly reporting, is quoted separately after a consultation.' },
  { q: 'How long does SEO take to work?', a: 'SEO is gradual. Google needs time to find, understand and trust new and improved pages, so progress is usually measured over months rather than days. How long depends on your industry, your competition and the state of your current website, which is why we report real Search Console data instead of making promises.' },
  { q: 'Can you guarantee a first-page ranking on Google?', a: 'No. Nobody controls Google’s results, and any guarantee of rankings should be treated with caution. We focus on the work that helps: useful pages for each service, a fast and technically sound website, local SEO and clear reporting.' },
  { q: 'Do you help with Google Business Profile?', a: 'Yes, as part of local SEO. We can help you set up or improve your Google Business Profile so your details, services and hours are accurate. The profile belongs to your business and is verified by you directly with Google.' },
  { q: 'Do you buy backlinks?', a: 'No. Buying links or using link schemes goes against Google’s spam policies and can harm your website. We focus on content and listings that give people a genuine reason to find and mention your business.' },
]

export const platformFaqs: Faq[] = [
  { q: 'Do I need to install any software?', a: 'No. The Webvora dashboard runs in your web browser, so you can use it on a computer, tablet or phone with your own private login.' },
  { q: 'Can my staff use the dashboard?', a: 'Team invitations are in development. Until they’re ready, please talk to us about how you’d like your team to work and we’ll explain the current options honestly.' },
  { q: 'Does the dashboard send messages to my customers?', a: 'The dashboard prepares booking confirmations, reminders, review requests and follow-ups. Sending them by email, SMS or WhatsApp needs a connected messaging provider, which isn’t included in the plan. Until then, you contact customers the way you do today.' },
  { q: 'Is the business assistant an AI chatbot?', a: 'No external AI service is connected. The business assistant answers plain-English questions about your bookings, customers and enquiries using your own dashboard data, and it can’t change anything.' },
]

/** What a website needs to do for each industry we focus on. Used on the website design page. */
export const industryNotes = [
  { name: 'Flooring', text: 'Showcase materials and finished rooms, explain the measuring and installation process, and make it easy to request a site visit with photos of the space.' },
  { name: 'Pest control', text: 'Clear pages for each pest and treatment, the areas you cover, what happens during a visit, and a fast way to report an urgent problem.' },
  { name: 'Physiotherapy', text: 'Conditions you treat, what to expect at a first appointment, practitioner profiles and a simple way to request a booking.' },
  { name: 'Cleaning', text: 'Home, office and move-in or move-out services explained clearly, with a quick quote request that captures the size of the job.' },
  { name: 'Automotive', text: 'Servicing, repairs and opening hours up front, with a job request form that lets customers describe the problem and attach photos.' },
  { name: 'Home services', text: 'Plumbing, electrical, aircon and renovation businesses need trust, clear services and a job request customers can send at any hour.' },
]

/** Closely related features, used to cross-link the feature pages. */
export const relatedFeatures: Record<string, string[]> = {
  'business-overview': ['business-analytics', 'booking-management', 'enquiry-management'],
  'customer-management': ['booking-management', 'customer-follow-ups', 'review-management'],
  'enquiry-management': ['job-capture', 'customer-follow-ups', 'customer-management'],
  'booking-management': ['notifications-automation', 'customer-management', 'business-overview'],
  'review-management': ['customer-management', 'customer-follow-ups', 'business-analytics'],
  'notifications-automation': ['booking-management', 'customer-follow-ups', 'review-management'],
  'business-assistant': ['business-analytics', 'business-overview', 'customer-management'],
  'business-analytics': ['business-overview', 'business-assistant', 'enquiry-management'],
  'customer-follow-ups': ['enquiry-management', 'customer-management', 'notifications-automation'],
  'job-capture': ['enquiry-management', 'booking-management', 'customer-management'],
}

export interface Guide { slug: string; title: string; short: string; description: string; published: string; updated: string; readingMinutes: number }

export const guides: Guide[] = [
  {
    slug: 'website-cost-singapore',
    title: 'How much does a business website cost in Singapore?',
    short: 'What you actually pay for, how one-off and monthly pricing compare, and the questions to ask before you sign.',
    description: 'What a small business website in Singapore really costs: design, hosting, domain, maintenance and changes, one-off vs monthly pricing, and questions to ask.',
    published: '2026-12-10', updated: '2026-12-11', readingMinutes: 9,
  },
  {
    slug: 'small-business-website-checklist',
    title: 'What should a small business website include? A checklist',
    short: 'The pages, details and features that help a Singapore service business turn visitors into enquiries.',
    description: 'A practical checklist for Singapore small business websites: essential pages, contact options, trust, mobile speed, PDPA basics and SEO set-up.',
    published: '2026-12-10', updated: '2026-12-10', readingMinutes: 6,
  },
  {
    slug: 'website-design-and-seo',
    title: 'Website design and SEO: how they work together',
    short: 'Why the way a website is planned and built decides how easily Google, and customers, can find it.',
    description: 'How website design affects SEO for small businesses: page structure, one page per service, speed, mobile design, local SEO and Search Console.',
    published: '2026-12-10', updated: '2026-12-10', readingMinutes: 6,
  },
  {
    slug: 'website-booking-enquiry-system',
    title: 'Online booking and enquiry systems for your website',
    short: 'Enquiry forms, booking requests and instant booking compared, and how to choose one for a Singapore service business.',
    description: 'How online booking and enquiry systems work for Singapore service businesses: forms vs instant booking, what to ask customers, PDPA, reminders and costs.',
    published: '2026-12-11', updated: '2026-12-11', readingMinutes: 7,
  },
  {
    slug: 'service-business-website-by-industry',
    title: 'Website design for service businesses, industry by industry',
    short: 'What a website should cover for cleaning, pest control, flooring, renovation, aircon, automotive and clinic businesses in Singapore.',
    description: 'What a website needs for Singapore cleaning, pest control, flooring, renovation, aircon, car workshop and clinic businesses: pages, trust signals and forms.',
    published: '2026-12-11', updated: '2026-12-11', readingMinutes: 8,
  },
]
