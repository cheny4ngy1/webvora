import { defineConfig, devices } from '@playwright/test'

/**
 * Tests run against the production build served by `astro preview` on 127.0.0.1:4322.
 * The build uses SITE_URL=https://www.example.com (a reserved test domain) so canonical and
 * sitemap checks have an absolute address; nothing is fetched from it. All other hosts are blocked.
 */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4322', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npx astro preview --host 127.0.0.1 --port 4322',
    url: 'http://127.0.0.1:4322/',
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
