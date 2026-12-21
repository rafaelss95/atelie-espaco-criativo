import { test, expect } from '@playwright/test';

const pages = [
  ['/', 'home'],
  ['/catalogo', 'catalog'],
  ['/produtos/kit-sacolinhas-meninas', 'product'],
  ['/404.html', 'not-found'],
];

const viewports = [
  { height: 844, width: 390 },
  { height: 800, width: 1280 },
];

test.beforeEach(async ({ page }, testInformation) => {
  const theme = testInformation.project.name.includes('dark') ? 'dark' : 'light';
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
  await page.addInitScript((chosen) => {
    localStorage.setItem('atelie-theme', chosen);
  }, theme);
  await page.route('**/*.mp4', (route) => route.abort());
});

test('the document width stays within the viewport @scroll-bounds', async ({
  page,
}, testInformation) => {
  const theme = testInformation.project.name.includes('dark') ? 'dark' : 'light';
  for (const [url, label] of pages) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${label} ${viewport.width} ${theme}`).toBeLessThanOrEqual(0);
    }
  }
});
