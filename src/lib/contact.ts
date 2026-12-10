/** Contact form rules, shared by the page script. Mirrors what a server endpoint should re-check. */
export interface ContactFields { name: string; business: string; email: string; phone: string; industry: string; message: string; consent: boolean }

export const LIMITS = { name: 120, business: 120, email: 254, phone: 30, message: 2000 }

export function validateContact(f: ContactFields): Record<string, string> {
  const e: Record<string, string> = {}
  const name = f.name.trim(), email = f.email.trim(), phone = f.phone.trim(), message = f.message.trim()
  if (!name) e.name = 'Enter your name.'
  else if (name.length > LIMITS.name) e.name = `Keep your name under ${LIMITS.name} characters.`
  if (f.business.trim().length > LIMITS.business) e.business = `Keep the business name under ${LIMITS.business} characters.`
  if (!email) e.email = 'Enter your email address so we can reply.'
  else if (email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Enter a valid email address, like name@company.com.'
  if (phone) {
    const digits = phone.replace(/\D/g, '')
    if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 8 || digits.length > 15) e.phone = 'Enter a valid phone number, like +65 9123 4567, or leave it blank.'
  }
  if (!message) e.message = 'Tell us a little about what you need.'
  else if (message.length < 10) e.message = 'Please add a little more detail (at least 10 characters).'
  else if (message.length > LIMITS.message) e.message = `Keep your message under ${LIMITS.message} characters.`
  if (!f.consent) e.consent = 'Please confirm you’ve read the privacy policy.'
  return e
}

export function composeMessage(f: ContactFields, interests: string[]) {
  const lines: string[] = [`Name: ${f.name.trim()}`]
  if (f.business.trim()) lines.push(`Business: ${f.business.trim()}`)
  lines.push(`Email: ${f.email.trim()}`)
  if (f.phone.trim()) lines.push(`Phone: ${f.phone.trim()}`)
  if (f.industry) lines.push(`Industry: ${f.industry}`)
  if (interests.length) lines.push(`Interested in: ${interests.join(', ')}`)
  return [...lines, '', f.message.trim()].join('\n')
}
