import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  // GitHub Actions: blob reports, merged into one HTML report by the workflow's merge-reports job,
  // plus `github`, which turns each failure into an annotation on the run and the pull request.
  // Local runs and Jenkins (which sets CI but not GITHUB_ACTIONS): list, HTML and JUnit.
  reporter: process.env.GITHUB_ACTIONS
    ? [['blob'], ['junit', { outputFile: 'results/junit.xml' }], ['github']]
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://automationexercise.com',
    navigationTimeout: 30_000,
    /* The site marks elements with data-qa, so getByTestId('login-email') targets [data-qa="login-email"]. */
    testIdAttribute: 'data-qa',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: ['seed.spec.ts', 'ui/**/*.spec.ts'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testMatch: ['seed.spec.ts', 'ui/**/*.spec.ts'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testMatch: ['seed.spec.ts', 'ui/**/*.spec.ts'],
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'api',
      testMatch: 'api/**/*.spec.ts',
      use: {},
    },
  ],
});
