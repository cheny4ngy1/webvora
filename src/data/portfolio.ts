/**
 * Portfolio demonstrations. These are FICTIONAL businesses designed to show what a Webvora
 * website and dashboard set-up can look like. They are not clients, and every page that shows
 * them says so. Screenshots are generated from scripts/demos (see README).
 */
export interface Demo {
  slug: string
  name: string
  industry: string
  area: string
  summary: string
  challenge: string
  approach: string[]
  pages: string[]
  platform: string[]
  palette: string[]
  accent: string
}

export const demos: Demo[] = [
  {
    slug: 'timberlane-flooring',
    name: 'Timberlane Flooring Co.',
    industry: 'Flooring specialist',
    area: 'Islandwide',
    summary: 'A warm, material-led website for a fictional flooring specialist, built to turn renovation enquiries into site visits.',
    challenge: 'Homeowners compare several flooring contractors and want to see finishes, understand the process and get a quote without phoning around.',
    approach: [
      'Large, natural-light imagery of finished floors to sell the material, not just the service.',
      'Service pages for vinyl, engineered timber and SPC flooring, each with its own enquiry form.',
      'A 24/7 job request form where homeowners attach photos of the space and preferred visit times.',
      'A simple four-step process section that explains measuring, samples, installation and aftercare.',
    ],
    pages: ['Home', 'Vinyl flooring', 'Engineered timber', 'SPC flooring', 'Process', 'Request a quote'],
    platform: ['Job capture with photos', 'Enquiry tracking', 'Site-visit bookings', 'Review requests after installation'],
    palette: ['#2b211a', '#c79a63', '#f4eee6'],
    accent: '#c79a63',
  },
  {
    slug: 'kinetiq-physio',
    name: 'Kinetiq Physio Studio',
    industry: 'Physiotherapy clinic',
    area: 'Central Singapore',
    summary: 'A calm, clinical-but-friendly website for a fictional physiotherapy studio, designed around booking first appointments.',
    challenge: 'New patients need reassurance about conditions treated, what a first session involves and how to book, often on their phone between work meetings.',
    approach: [
      'Condition pages (back pain, sports injuries, post-surgery rehab) written in plain language.',
      'A clear “Your first visit” section that reduces anxiety before booking.',
      'Appointment requests with preferred time of day, flowing into the booking schedule.',
      'Reminder messages prepared for every confirmed appointment to reduce no-shows.',
    ],
    pages: ['Home', 'Conditions treated', 'Your first visit', 'Our physiotherapists', 'Book an appointment'],
    platform: ['Booking management', 'Booking reminders (provider required)', 'Customer records and notes', 'Analytics for no-show rates'],
    palette: ['#0f2b2a', '#3e9c8f', '#eef6f3'],
    accent: '#3e9c8f',
  },
  {
    slug: 'neatly-cleaning',
    name: 'Neatly Cleaning Co.',
    industry: 'Home and office cleaning',
    area: 'Islandwide',
    summary: 'A bright, confident website for a fictional cleaning company, focused on fast quotes for homes and small offices.',
    challenge: 'Customers want a price indication and a time slot quickly. Most enquiries arrive in the evening, after office hours.',
    approach: [
      'Separate paths for home, move-in/move-out and office cleaning.',
      'A job request form that captures property type, size and photos at any hour.',
      'Follow-ups scheduled for quotes that haven’t been accepted after a few days.',
      'Review requests after each completed job to build trust over time.',
    ],
    pages: ['Home', 'Home cleaning', 'Move-in / move-out', 'Office cleaning', 'Get a quote'],
    platform: ['24/7 job capture', 'Customer follow-ups', 'Review management', 'Enquiry tracking'],
    palette: ['#10233f', '#2f7de1', '#f1f6fd'],
    accent: '#2f7de1',
  },
]
