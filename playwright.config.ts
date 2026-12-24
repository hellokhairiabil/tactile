import { defineConfig } from '@playwright/test';

const port = process.env.PORT ?? '4173';

export default defineConfig({
  testDir: 'tests',
  workers: 2,
  fullyParallel: true,
  timeout: 20_000,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 360, height: 640 },
    // Set CHROMIUM_PATH to use an already installed browser.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: { command: 'node tests/serve.mjs', url: `http://127.0.0.1:${port}`, reuseExistingServer: true },
});
