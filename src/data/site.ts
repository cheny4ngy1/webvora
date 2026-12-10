/**
 * Webvora business information: the one place to edit company details, pricing, services,
 * platform features and FAQs. Pages read everything from here.
 *
 * Values set to null are not shown on the website. Fill them in when they are confirmed
 * (see README, "Editing business information"). Nothing here is invented: unknown details
 * (contact email, company registration, setup fees, contract length, refund policy) stay null
 * until you provide them. The phone and WhatsApp number were confirmed by the owner.
 */

export const company = {
  name: 'Webvora',
  tagline: 'Your website. Your business tools. One platform.',
  description:
    'Webvora designs, hosts and maintains websites for Singapore small businesses, and gives every owner a private dashboard to manage enquiries, bookings, customers and reviews.',
  location: 'Singapore',
  /** Shown on the Contact page and in the footer when set. */
  email: null as string | null,
  phone: '+65 8710 5666' as string | null,
  /** Digits only with country code, e.g. '6591234567'. Enables "Chat on WhatsApp" links. */
  whatsapp: '6587105666' as string | null,
  /** Company registration (UEN), shown in the footer and legal pages when set. */
  uen: null as string | null,
  /** Registered business name for the legal pages, e.g. 'Webvora Pte. Ltd.'. */
  legalName: null as string | null,
  /** Endpoint that receives contact-form submissions (see README). Empty: the form never sends. */
  contactEndpoint: (import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined) || null,
  legalUpdated: '10 December 2026',
  /** Google Search Console HTML-tag verification for https://cheny4ngy1.github.io/webvora/.
   *  Keep it: removing the tag un-verifies the property. Null to leave the tag out. */
  /** Google Analytics 4 Measurement ID (property "Webvora website"). Loaded only after the visitor accepts
   *  the cookie banner (see AnalyticsConsent.astro). Null to remove analytics and the banner. */
  gaMeasurementId: 'G-NR6KC446E9' as string | null,
  googleSiteVerification: 'hz5nv0LVcHv1KRLayx6ZfuM0j02QdntKbP7cX61woN4' as string | null,
}

/** The main package. Only the price and inclusions are confirmed. */
export const plan = {
  name: 'Webvora Complete',
  /** Confirmed: S$250 per month per business, in Singapore dollars. */
  price: 250,
  currency: 'SGD',
  period: 'month',
  /** Amount only, e.g. on the pricing card next to "/month". */
  priceLabel: 'S$250',
  /** Use this wherever the price is written in text, so it always reads the same. */
  pricePerPeriod: 'S$250/month',
  summary: 'A professionally designed website and your own business management dashboard, hosted and looked after by us.',
  /** Not confirmed yet. Null values are shown as "confirmed with you before you start". */
  setupFee: null as string | null,
  minimumTerm: null as string | null,
}

export type FeatureStatus = 'available' | 'provider' | 'development'
export const STATUS_LABEL: Record<FeatureStatus, string> = {
  available: 'Available',
  provider: 'Needs a connected provider',
  development: 'In development',
}

export interface Feature {
  slug: string
  name: string
  short: string
  status: FeatureStatus
  /** Plain-language note about limits or what still needs connecting. */
  note?: string
  intro: string
  points: string[]
  helps: string
  title: string
  description: string
}

/** Platform features, in menu order. Statuses reflect what the platform does today. */
export const features: Feature[] = [
  {
    slug: 'business-overview', name: 'Business overview', short: 'See today’s bookings, new enquiries and recent activity at a glance.', status: 'available',
    intro: 'The first screen you see when you sign in. It brings the day’s most important numbers and recent activity together, so you know what needs attention before you open anything else.',
    points: ['Today’s and upcoming bookings', 'New and open enquiries', 'Recent customer activity', 'Quick links to the work that’s waiting'],
    helps: 'Start each day knowing exactly what is booked and who is waiting for a reply.',
    title: 'Small business dashboard and daily overview', description: 'See today’s bookings, new enquiries, job requests and recent customer activity on one screen. Part of the Webvora business platform for Singapore SMEs.',
  },
  {
    slug: 'customer-management', name: 'Customer management', short: 'Keep every customer’s details, history and notes in one organised place.', status: 'available',
    intro: 'A tidy customer list that replaces scattered spreadsheets, chat histories and notebooks. Each record keeps contact details, bookings, enquiries and your team’s notes together.',
    points: ['Customer records with contact details', 'Booking and enquiry history per customer', 'Private notes for your team', 'Search and organised lists'],
    helps: 'Recognise returning customers and pick up conversations where you left off.',
    title: 'Customer management software for small businesses', description: 'Keep every customer’s contact details, booking history and notes in one private, organised place, instead of spread across chats and spreadsheets.',
  },
  {
    slug: 'enquiry-management', name: 'Enquiry management', short: 'Receive website enquiries and track each one until it’s won or closed.', status: 'available',
    intro: 'Enquiries from your website land in one list instead of a crowded inbox. Track each one from new to in progress, won or closed, and turn good leads into customers in a click.',
    points: ['Website enquiries collected automatically', 'Clear statuses from new to won', 'Convert an enquiry into a customer record', 'Never lose track of who needs a reply'],
    helps: 'Reply faster and stop potential customers slipping through the cracks.',
    title: 'Enquiry and lead management for website enquiries', description: 'Every website enquiry lands in your dashboard with a clear status, so you can reply, follow up and see which leads become booked jobs.',
  },
  {
    slug: 'booking-management', name: 'Booking management', short: 'Organise appointments with clear statuses and no double bookings.', status: 'available',
    intro: 'Create, reschedule and update bookings in one schedule. Booking rules stop overlapping confirmed appointments, and every booking carries a clear status your whole team understands.',
    points: ['Create and update bookings', 'Pending, confirmed, completed, cancelled and no-show statuses', 'Overlap checks for confirmed bookings', 'Schedules shown in your business time zone'],
    helps: 'Keep your calendar accurate and your team on the same page.',
    title: 'Booking and appointment management software', description: 'Create and manage appointments with clear statuses and automatic overlap checks, so your team avoids double bookings. Built for service businesses.',
  },
  {
    slug: 'review-management', name: 'Review management', short: 'Track review requests and encourage happy customers to leave a review.', status: 'available',
    note: 'Review requests are prepared and tracked in the dashboard. Sending them by email or SMS needs a connected messaging provider.',
    intro: 'Good reviews win trust. Webvora helps you ask the right customers at the right time and keeps track of who has been asked, who has responded and who might need a gentle reminder.',
    points: ['Create review requests for recent customers', 'Track request statuses', 'See who has responded', 'Reminders prepared for customers who haven’t'],
    helps: 'Build a steady stream of reviews without remembering who you’ve asked.',
    title: 'Customer review request management', description: 'Keep track of which customers you’ve asked for a review and who has responded. Sending requests by email or SMS needs a connected provider.',
  },
  {
    slug: 'notifications-automation', name: 'Notifications and automation', short: 'Booking confirmations, cancellations and reminders, prepared automatically.', status: 'provider',
    note: 'Messages are prepared and queued automatically today. Real email or SMS delivery starts once a messaging provider is connected for your business.',
    intro: 'Webvora prepares the routine messages that keep customers informed: booking confirmations, cancellation notices and reminders, using templates you can edit. You stay in control of what is sent and when.',
    points: ['Booking confirmation messages', 'Cancellation notices', 'Booking reminders', 'Editable message templates and customer opt-outs'],
    helps: 'Fewer no-shows and fewer “just checking” phone calls.',
    title: 'Booking confirmations and reminders', description: 'Booking confirmations, cancellations and reminders are prepared automatically. Delivering them needs a connected email or SMS provider.',
  },
  {
    slug: 'business-assistant', name: 'Business assistant', short: 'Ask plain-English questions about your bookings, customers and enquiries.', status: 'available',
    note: 'The assistant works from your own dashboard data and runs inside Webvora. It is not connected to an external AI service, and it never changes your data.',
    intro: 'Ask questions like “What’s booked tomorrow?” or “Which enquiries are still open?” and get clear answers drawn from your own business data. It separates facts from suggestions and tells you where to go to take action.',
    points: ['Answers about bookings, customers and enquiries', 'Facts clearly separated from suggestions', 'Points you to the right page to act', 'Read-only: it never changes your data'],
    helps: 'Get quick answers without digging through screens.',
    title: 'Business assistant: ask questions about your data', description: 'Ask plain-English questions about your bookings, customers and enquiries and get answers from your own dashboard data. Read-only, with no external AI.',
  },
  {
    slug: 'business-analytics', name: 'Business analytics', short: 'Understand bookings, customers, enquiries and reviews over time.', status: 'available',
    intro: 'Simple, honest charts of how your business is doing: bookings, completion and no-show rates, new customers, enquiries and reviews, for the last week, month, quarter or year, compared with the period before.',
    points: ['Bookings, completions, cancellations and no-shows', 'New customers and enquiries', 'Period-on-period comparisons', 'Charts with a table view for every figure'],
    helps: 'Spot what’s improving and what needs attention, with real numbers.',
    title: 'Business analytics dashboard for small businesses', description: 'Track bookings, customers, enquiries and reviews over time with clear charts and month-to-month comparisons, so you can see what’s working.',
  },
  {
    slug: 'customer-follow-ups', name: 'Customer follow-ups', short: 'A follow-up plan for every open enquiry, so none are forgotten.', status: 'available',
    note: 'Follow-ups are scheduled and tracked in the dashboard, and each message is prepared for your approval. Automatic delivery needs a connected email or SMS provider.',
    intro: 'Many enquiries are lost simply because nobody followed up. Webvora schedules follow-ups for open enquiries, prepares each message for your approval and stops automatically when a customer books, replies or opts out.',
    points: ['Follow-up schedules for open enquiries', 'Messages prepared for your approval', 'Stops when the customer books or opts out', 'A clear history of every follow-up'],
    helps: 'Recover enquiries that would otherwise have gone quiet.',
    title: 'Customer follow-up planning and tracking', description: 'Plan and track a follow-up for every open enquiry so potential customers aren’t forgotten. Sending messages needs a connected provider.',
  },
  {
    slug: 'job-capture', name: '24/7 job capture', short: 'Customers request a job any time, with photos, even when you’re closed.', status: 'available',
    note: 'Requests and photos are captured and shown in your dashboard. Automatic confirmation emails or texts to the customer need a connected messaging provider.',
    intro: 'Your website keeps working after hours. Customers describe the job, choose a preferred date and time and attach photos. You review each request in the morning, contact the customer and turn it into a booking.',
    points: ['A request form built for mobile', 'Photo uploads with size and type checks', 'Opening hours shown, with requests still accepted when you’re closed', 'Spam and flood protection'],
    helps: 'Capture work that arrives at 11pm instead of losing it to a competitor.',
    title: '24/7 online job request form with photo uploads', description: 'Customers can request a job at any time, with details, photos and a preferred time, even when you’re closed. Requests wait in your dashboard.',
  },
]

/** Coming soon to the platform. */
export const inDevelopment = [
  { name: 'Client account and billing portal', text: 'View your plan, renewal date and payment history inside your dashboard.' },
  { name: 'Team invitations', text: 'Invite staff to your dashboard by email with the right permissions.' },
]

/** Integrations that need an external account before they can work. */
export const providerIntegrations = [
  { name: 'Email and SMS delivery', text: 'Sending booking messages, review requests and follow-ups to customers.' },
  { name: 'WhatsApp Business messaging', text: 'Automated WhatsApp messages. A simple “Chat on WhatsApp” button only needs your number.' },
  { name: 'Online payments', text: 'Webvora does not take payments on your behalf today.' },
]

export const websiteServices = [
  { title: 'Designed for your business', text: 'A custom design built around your brand colours, services and the customers you want to reach.' },
  { title: 'Mobile first', text: 'Most customers will find you on their phone. Every page is designed and tested for small screens first.' },
  { title: 'Services, clearly presented', text: 'Service pages that explain what you do, where you work and why customers should choose you.' },
  { title: 'Enquiries and job requests', text: 'Contact and job-request forms that feed straight into your dashboard.' },
  { title: 'Booking enquiries', text: 'Let customers ask for an appointment and a preferred time, where it suits your business.' },
  { title: 'WhatsApp chat button', text: 'A one-tap “Chat on WhatsApp” button, where you’d like customers to reach you that way.' },
  { title: 'SEO foundations', text: 'Clean page structure, titles, descriptions, sitemaps and fast loading from day one.' },
  { title: 'Ongoing management', text: 'Content updates, fixes and improvements handled by us as your business changes.' },
]

export const careServices = [
  'Website hosting management',
  'Website maintenance and software updates',
  'Technical monitoring',
  'Bug fixes and troubleshooting',
  'Website content updates',
  'Performance improvements',
  'Security maintenance where applicable',
]

export const seoServices = [
  { title: 'Keyword research', text: 'Find the words Singapore customers actually type when looking for your services.' },
  { title: 'On-page SEO', text: 'Titles, headings, descriptions and content structured so Google understands each page.' },
  { title: 'Technical SEO', text: 'Speed, mobile usability, indexing, structured data and crawl issues checked and fixed.' },
  { title: 'Local SEO strategy', text: 'Help appearing for searches in your area, including your Google Business Profile.' },
  { title: 'Search-friendly content', text: 'Clear service and area pages written for people first, and search engines second.' },
  { title: 'Google Search Console setup', text: 'Verify your domain, connect Search Console and submit your sitemap.' },
  { title: 'Performance monitoring', text: 'Track impressions, clicks, average position and the queries people use to find you.' },
  { title: 'Monthly SEO reporting', text: 'A plain-English report each month: what changed, what we did and what comes next.' },
]

export const process = [
  { step: '01', title: 'Consultation', text: 'We learn about your business, your customers and what you need your website to do. No obligation.' },
  { step: '02', title: 'Design and content', text: 'We design your website around your brand and write clear service content with you.' },
  { step: '03', title: 'Dashboard set-up', text: 'Your private dashboard is set up with your services, opening hours and booking preferences.' },
  { step: '04', title: 'Review and launch', text: 'You review everything. Once you’re happy, we launch your website on your domain.' },
  { step: '05', title: 'Ongoing care', text: 'We host, maintain and improve your website while you run your business from the dashboard.' },
]

export const faqs = [
  { q: 'What’s included in the S$250/month?', a: 'Your professionally designed website, hosting management, maintenance, content updates, and your own private business dashboard with customer, enquiry, booking, review, analytics, follow-up and job-capture tools.' },
  { q: 'Is there a setup fee or a minimum contract?', a: 'Any one-time costs and the length of your agreement are confirmed with you in writing before any work starts. There are no hidden charges.' },
  { q: 'Do I own my content?', a: 'Your business information, text, images and customer records are yours. Ask us about exporting your data at any time.' },
  { q: 'Can other businesses see my customers?', a: 'No. Every business has its own private dashboard and login, and access is restricted to your business by the platform’s security rules.' },
  { q: 'Does Webvora send emails and text messages to my customers?', a: 'The dashboard prepares confirmations, reminders, review requests and follow-ups. Sending them by email or SMS requires connecting a messaging provider for your business. We’ll tell you clearly what is connected.' },
  { q: 'Can you guarantee first place on Google?', a: 'No one can honestly guarantee rankings. We build strong SEO foundations, improve your pages and report results monthly so you can see real progress.' },
  { q: 'I already have a website. Can you help?', a: 'Yes. We can redesign it or rebuild it on Webvora, and move your domain across when you’re ready.' },
  { q: 'How long does it take to launch?', a: 'It depends on how many pages you need and how quickly content is ready. We’ll agree a timeline with you during the consultation.' },
  { q: 'Which businesses do you work with?', a: 'Singapore small businesses such as flooring specialists, pest control, physiotherapy clinics, cleaning companies and automotive services, and many others that take bookings or enquiries.' },
  { q: 'Can I make changes to my website?', a: 'Yes. You can update content such as services and opening hours in your dashboard, and we handle design and technical changes as part of ongoing management.' },
]

export const industries = ['Flooring', 'Pest control', 'Physiotherapy', 'Cleaning', 'Automotive', 'Home services']

export const nav = [
  { href: '/website-design/', label: 'Websites' },
  { href: '/business-platform/', label: 'Platform' },
  { href: '/seo-services/', label: 'SEO' },
  { href: '/portfolio/', label: 'Portfolio' },
  { href: '/pricing/', label: 'Pricing' },
  { href: '/about/', label: 'About' },
]
