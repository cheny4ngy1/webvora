/** Small helpers for JSON-LD structured data. Only describe content that is visible on the page. */
import { plan } from '../data/site'
import { absUrl } from './paths'

/**
 * The Webvora Complete offer: S$250 per month per business. Only use it on nodes that describe the whole
 * Webvora Complete plan (not on individual services or features), and keep it matching the visible price.
 * Setup fees and contract terms are not stated because they haven't been confirmed.
 */
export const planOffer = (site?: URL) => ({
  '@type': 'Offer',
  name: plan.name,
  price: plan.price,
  priceCurrency: plan.currency,
  priceSpecification: {
    '@type': 'UnitPriceSpecification', price: plan.price, priceCurrency: plan.currency,
    unitCode: 'MON', unitText: plan.period, referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
  },
  eligibleRegion: { '@type': 'Country', name: 'Singapore' },
  ...(site ? { url: absUrl('/pricing/', site) } : {}),
})

export const faqPage = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})
