import { defineConfig, devices } from '@playwright/test';

const BASE = 'http://localhost:4321/portfolio-website/';

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: { baseURL: BASE },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4321 --ignore-lock',
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
