import { defineConfig, devices } from '@playwright/test';

// const dotenv = require('dotenv');
// const path = require('path');
// dotenv.config({ path: path.resolve(__dirname, '.env') });

const isBuggy = process.env.SITE_VERSION === 'buggy';

// UI Base URL (main website)
const baseUrl = isBuggy
  ? 'https://with-bugs.practicesoftwaretesting.com'
  : 'https://practicesoftwaretesting.com';

// API Base URL (hosted on separate subdomain)
const apiBaseUrl = isBuggy
  ? 'https://api-with-bugs.practicesoftwaretesting.com'
  : 'https://api.practicesoftwaretesting.com';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // ✅ Reporter setup — includes HTML output with screenshots & traces
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports', open: 'never' }],
  ],

  use: {
    baseURL: baseUrl,
    testIdAttribute: 'data-test',
    headless: true,
    screenshot: 'only-on-failure',      // ✅ capture screenshots on failure
    video: 'retain-on-failure',         // ✅ keep video recordings for failed tests
    trace: 'retain-on-failure',         // ✅ keep Playwright trace for failed tests
  },

  projects: [
    // UI Tests
    {
      name: 'ui-tests',
      testDir: './tests/positiveTestCases',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: baseUrl,
      },
    },

    // API Tests
    {
      name: 'api-tests',
      testDir: './tests/api',
      use: {
        baseURL: apiBaseUrl,
      },
    },
  ],
});
