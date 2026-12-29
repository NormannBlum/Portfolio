import { defineConfig, devices } from '@playwright/test';

/**
 * The tests run against the production build in `dist/`, so use `npm run e2e`,
 * which builds first. There is no web server, see `e2e/fixtures.ts`.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://portfolio.test',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
