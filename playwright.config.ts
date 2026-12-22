import type { PlaywrightWorkerOptions } from '@playwright/test';
import { defineConfig } from '@playwright/test';

const chromium = {
  browserName: 'chromium',
  launchOptions: { args: ['--font-render-hinting=none'] },
} satisfies Partial<PlaywrightWorkerOptions>;
const LOCALE = 'pt-BR';
const PREVIEW_ADDRESS = 'http://127.0.0.1:4173';
const SCREENSHOT_DIFFERENCE_RATIO = 0.01;
const SERVER_TIMEOUT_IN_MILLISECONDS = 15_000;
const TEST_TIMEOUT_IN_MILLISECONDS = 90_000;
const TIME_ZONE = 'America/Maceio';
const phone = { hasTouch: true, isMobile: true, viewport: { height: 844, width: 390 } } as const;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: SCREENSHOT_DIFFERENCE_RATIO,
    },
  },
  failOnFlakyTests: true,
  forbidOnly: true,
  fullyParallel: true,
  projects: [
    {
      grepInvert: /@touch/u,
      name: 'desktop',
      use: { ...chromium, colorScheme: 'dark', viewport: { height: 800, width: 1280 } },
    },
    {
      grep: /@responsive|@safari/u,
      grepInvert: /@mouse/u,
      name: 'iphone',
      use: { ...phone, browserName: 'webkit', colorScheme: 'dark' },
    },
    { grepInvert: /@mouse/u, name: 'phone', use: { ...chromium, ...phone, colorScheme: 'light' } },
    {
      grepInvert: /@mouse|@no-tablet|@pictures|@responsive/u,
      name: 'tablet',
      use: { ...chromium, ...phone, colorScheme: 'light', viewport: { height: 1180, width: 820 } },
    },
  ],
  reporter: 'list',
  snapshotPathTemplate: 'tests/browser/screenshots/{projectName}/{arg}{ext}',
  testDir: 'tests/browser',
  timeout: TEST_TIMEOUT_IN_MILLISECONDS,
  use: {
    baseURL: PREVIEW_ADDRESS,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    locale: LOCALE,
    timezoneId: TIME_ZONE,
  },
  webServer: {
    command: 'python3 tests/browser/serve.py',
    reuseExistingServer: false,
    timeout: SERVER_TIMEOUT_IN_MILLISECONDS,
    url: PREVIEW_ADDRESS,
  },
  workers: '100%',
});
