import { defineConfig, devices } from '@playwright/test';

/**
 * e2e tests against the production build (`npm run e2e:prod`): cache headers, the service worker's offline start and
 * quiet updates, and preloading. The development server has no service worker, so these run on a real build served
 * by scripts/serve-dist.mjs.
 */
const port = 4310;

export default defineConfig({
  testDir: './e2e/prod',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    locale: 'de-DE',
    serviceWorkers: 'allow',
  },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: `npm run build && node scripts/serve-dist.mjs ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 300_000,
  },
});
