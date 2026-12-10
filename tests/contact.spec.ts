import { expect, test } from './fixtures'

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/contact/') })

  test('shows every required-field error and focuses the first one', async ({ page }) => {
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByRole('alert')).toHaveText('Please check the 4 highlighted fields.')
    await expect(page.getByLabel('Your name')).toBeFocused()
    await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByText('Enter your name.')).toBeVisible()
    await expect(page.getByText('Enter your email address so we can reply.')).toBeVisible()
    await expect(page.getByText('Tell us a little about what you need.')).toBeVisible()
    await expect(page.getByText('Please confirm you’ve read the privacy policy.')).toBeVisible()
  })

  test('checks email, phone and message length; errors clear as they are fixed', async ({ page }) => {
    await page.getByLabel('Your name').fill('Test Person')
    await page.getByLabel('Email').fill('test@')
    await page.getByLabel('Phone (optional)').fill('12ab')
    await page.getByLabel('How can we help?').fill('Hi')
    await page.getByLabel(/I agree that Webvora/).check()
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Enter a valid email address, like name@company.com.')).toBeVisible()
    await expect(page.getByText(/Enter a valid phone number/)).toBeVisible()
    await expect(page.getByText(/at least 10 characters/)).toBeVisible()
    await page.getByLabel('Email').fill('test@example.com')
    await expect(page.getByText('Enter a valid email address, like name@company.com.')).toBeHidden()
    await expect(page.getByLabel('Email')).not.toHaveAttribute('aria-invalid', 'true')
  })

  test('a valid message is never reported as sent when no delivery service is connected', async ({ page }) => {
    let posted = false
    page.on('request', (r) => { if (r.method() === 'POST') posted = true })
    await page.getByLabel('Your name').fill('Test Person')
    await page.getByLabel('Business name (optional)').fill('Test Cleaning Co')
    await page.getByLabel('Email').fill('test@example.com')
    await page.getByLabel('Phone (optional)').fill('+65 9123 4567')
    await page.getByLabel('Industry (optional)').selectOption('Cleaning')
    await page.locator('#contact-form').getByText('SEO services', { exact: true }).click()
    await page.getByLabel('How can we help?').fill('We need a new website with online quote requests.')
    await expect(page.locator('#m-count')).toHaveText('49 / 2000')
    await page.getByLabel(/I agree that Webvora/).check()
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByRole('heading', { name: 'Your message is ready, but it hasn’t been sent' })).toBeVisible()
    await expect(page.getByText(/nothing has been sent and we haven’t received your details/)).toBeVisible()
    await expect(page.locator('#r-text')).toContainText('Business: Test Cleaning Co')
    await expect(page.locator('#r-text')).toContainText('Interested in: SEO services')
    await expect(page.getByText(/received your message/)).toBeHidden()
    expect(posted).toBe(false)
    await page.getByRole('button', { name: 'Edit message' }).click()
    await expect(page.getByLabel('How can we help?')).toHaveValue('We need a new website with online quote requests.')
  })
})
