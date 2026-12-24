import { defineConfig, devices } from '@playwright/test';

const port = process.env.PORT ?? '4173';
const viewport = { width: 360, height: 640 };

export default defineConfig({
  testDir: 'tests',
  workers: 2,
  fullyParallel: true,
  timeout: 20_000,
  use: { baseURL: `http://127.0.0.1:${port}`, viewport },
  projects: [
    // Set CHROMIUM_PATH to use an already installed browser.
    { name: 'chromium', use: { launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    // The engine behind every browser on an iPhone. Not the real thing, but close enough to catch most surprises.
    { name: 'webkit', use: { ...devices['iPhone 15'], viewport }, testMatch: /(every-component|guide|site)\.spec\.ts/ },
  ],
  webServer: { command: 'node tests/serve.mjs', url: `http://127.0.0.1:${port}`, reuseExistingServer: true },
});
