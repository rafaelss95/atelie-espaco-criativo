import type { PlaywrightWorkerOptions } from '@playwright/test';
import { defineConfig } from '@playwright/test';
import { shop } from '#source/shop';
import { METRICS_ADDRESS, METRICS_PORT_NUMBER } from '#tests/browser/helpers/metrics-site';

const chromium = {
  browserName: 'chromium',
  launchOptions: { args: ['--font-render-hinting=none'] },
} satisfies Partial<PlaywrightWorkerOptions>;
const LOCALE = 'pt-BR';
const METRICS_BUILD_TIMEOUT_IN_MILLISECONDS = 120_000;
const METRICS_FOLDER = 'dist-metrics';
const PREVIEW_ADDRESS = 'http://127.0.0.1:4173';
const SCREENSHOT_DIFFERENCE_RATIO = 0.01;
const SERVER_TIMEOUT_IN_MILLISECONDS = 15_000;
const STEP_TIMEOUT_IN_MILLISECONDS = 20_000;
const TEST_TIMEOUT_IN_MILLISECONDS = 90_000;
const phone = { hasTouch: true, isMobile: true, viewport: { height: 844, width: 390 } } as const;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: SCREENSHOT_DIFFERENCE_RATIO,
    },
    toPass: { timeout: STEP_TIMEOUT_IN_MILLISECONDS },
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
    actionTimeout: STEP_TIMEOUT_IN_MILLISECONDS,
    baseURL: PREVIEW_ADDRESS,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    locale: LOCALE,
    timezoneId: shop.timeZone,
  },
  webServer: [
    {
      command: 'pnpm exec astro preview --host 127.0.0.1 --ignore-lock --port 4173',
      reuseExistingServer: false,
      timeout: SERVER_TIMEOUT_IN_MILLISECONDS,
      url: PREVIEW_ADDRESS,
    },
    {
      command: `pnpm exec astro build --outDir ${METRICS_FOLDER} && pnpm exec astro preview --host 127.0.0.1 --ignore-lock --outDir ${METRICS_FOLDER} --port ${String(METRICS_PORT_NUMBER)}`,
      env: { SAMPLE_METRICS: 'on' },
      reuseExistingServer: false,
      timeout: METRICS_BUILD_TIMEOUT_IN_MILLISECONDS,
      url: METRICS_ADDRESS,
    },
  ],
  workers: '100%',
});
