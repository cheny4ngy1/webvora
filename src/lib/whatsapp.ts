/** Prepares the WhatsApp enquiry message. Nothing here sends anything: it only builds a wa.me link. */
export interface WhatsAppEnquiry { name: string; business: string; phone: string; service: string; message: string }

export function validateWhatsAppEnquiry(f: WhatsAppEnquiry) {
  const errors: Partial<Record<keyof WhatsAppEnquiry, string>> = {}
  if (!f.name.trim()) errors.name = 'Please enter your name.'
  const digits = f.phone.replace(/\D/g, '')
  if (f.phone.trim() && (digits.length < 8 || digits.length > 15 || /[^\d\s+()-]/.test(f.phone))) errors.phone = 'Please enter a valid phone number, e.g. +65 9123 4567.'
  if (!f.service) errors.service = 'Please choose a service.'
  if (f.message.trim().length < 5) errors.message = 'Please write a short message.'
  return errors
}

/** A neatly formatted message with every detail the visitor entered (empty optional fields are left out). */
export function buildWhatsAppMessage(f: WhatsAppEnquiry) {
  const line = (label: string, value: string) => (value.trim() ? [`*${label}:* ${value.trim()}`] : [])
  return [
    'Hello Webvora, I’d like to make an enquiry.',
    '',
    ...line('Name', f.name),
    ...line('Business', f.business),
    ...line('Phone', f.phone),
    ...line('Interested in', f.service),
    '',
    '*Message:*',
    f.message.trim(),
    '',
    '_Sent from the Webvora website_',
  ].join('\n')
}

export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
