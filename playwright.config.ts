import { defineConfig, devices } from '@playwright/test';

const port = 4300;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  // The suites in e2e/prod need the production build: npm run e2e:prod (playwright.prod.config.ts).
  testIgnore: 'prod/**',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    // The suites find elements by their German text; English is tested by choosing it explicitly.
    locale: 'de-DE',
  },
  // Every test runs on the desktop. Phone and tablet run only the tests tagged @layout: those whose result depends on
  // the project's window (positions, layout-specific controls, axe). Tests that set their own window size need no tag.
  projects: [
    {
      name: 'phone',
      grep: /@layout/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    {
      name: 'tablet',
      grep: /@layout/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 834, height: 1194 }, hasTouch: true },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `npx ng serve --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
});
