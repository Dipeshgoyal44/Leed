import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// Use the preinstalled Chromium when there is one (cloud sessions), else Playwright's own.
const executablePath = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const chromiumAs = (d: (typeof devices)[string]) => ({ ...d, defaultBrowserType: 'chromium' as const, launchOptions: { executablePath } });

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 60_000,
  use: { baseURL: 'http://localhost:4173', serviceWorkers: 'allow' },
  webServer: { command: 'node scripts/serve-out.mjs', url: 'http://localhost:4173', reuseExistingServer: true },
  projects: [
    { name: 'iphone-se', use: chromiumAs(devices['iPhone SE']) },
    { name: 'iphone-15-pro-max', use: chromiumAs(devices['iPhone 15 Pro Max']) },
  ],
});
