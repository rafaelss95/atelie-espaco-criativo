import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settle } from '#tests/browser/helpers/motion';
import { projectTheme, ThemeName } from '#tests/browser/helpers/themes';

const HERO_FRAME_MAXIMUM_RATIO = 0.52;
const HOVER_LIFT_IN_PIXELS = 2;
const POSTER_RATIO_TOLERANCE = 0.01;
const SIZE_TOLERANCE_IN_PIXELS = 2;
const processSteps = [
  { animation: 'process-choose-cursor', icon: 'selection', part: 'selection-cursor' },
  { animation: 'process-personalize-write', icon: 'personalization', part: 'personalize-writing' },
  { animation: 'process-print-feed', icon: 'production', part: 'production-paper' },
  { animation: 'process-shipping-vehicle', icon: 'shipping', part: 'shipping-vehicle' },
];
const starColorByTheme = {
  [ThemeName.DARK]: 'rgb(255, 171, 0)',
  [ThemeName.LIGHT]: 'rgb(180, 83, 9)',
} as const satisfies Record<ThemeName, string>;

test.beforeEach(async ({ page }) => {
  await page.route('**/assets/hero-kits.mp4', (route) => route.abort());
});

test('the highlights lead to products that exist', async ({ page, request }) => {
  await page.goto('/');
  const highlights = page.locator('[data-part="product-highlight"]').filter({ visible: true });
  await expect(highlights.first()).toBeVisible();
  for (const highlight of await highlights.all()) {
    await expect(highlight.locator('[data-part="product-highlight-title"]')).not.toBeEmpty();
    await expect(highlight.locator('[data-part="product-highlight-image"]')).toBeVisible();
    const address = (await highlight.getAttribute('href')) ?? '';
    expect(address).toMatch(/^\/produtos\/[a-z\d-]+$/u);
    const response = await request.get(address);
    expect(response.ok()).toBe(true);
    expect(new URL(response.url()).pathname).toBe(address);
  }
});

test('the feedbacks of the store show on the home page', async ({ page }, information) => {
  await page.goto('/');
  const card = page.locator('[data-variant="feedback"]').first();
  await expect(card.locator('[data-part="feedback-text"]')).not.toBeEmpty();
  await expect(card.locator('[data-part="feedback-name"]')).not.toBeEmpty();
  await expect(card.locator('[data-part="feedback-stars"]')).toHaveCSS(
    'color',
    starColorByTheme[projectTheme(information)],
  );
});

test('the video keeps its frame before it loads and without the web font', async ({ page }) => {
  await page.route('**/fonts.googleapis.com/**', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const frame = page.locator('[data-part="hero-motion"]');
  const video = frame.locator('video');
  await expect(video).toHaveAttribute('loop');
  const first = await boxOf(frame);
  const videoBox = await boxOf(video);
  expect(Math.abs(videoBox.width - first.width)).toBeLessThanOrEqual(SIZE_TOLERANCE_IN_PIXELS);
  const posterRatio = await video.evaluate(async (element) => {
    const poster = new Image();
    poster.src = element.getAttribute('poster') ?? '';
    await poster.decode();
    return poster.naturalWidth / poster.naturalHeight;
  });
  expect(Math.abs(posterRatio - first.width / first.height)).toBeLessThan(POSTER_RATIO_TOLERANCE);
  const card = await boxOf(
    page.getByRole('region', { name: copy.text.bestSellingProductsHeading }),
  );
  expect(first.height).toBeLessThan(card.height * HERO_FRAME_MAXIMUM_RATIO);
  await page.waitForLoadState('load');
  await expect(page.locator('[data-part="product-highlight-image"]').first()).toBeVisible();
  const last = await boxOf(frame);
  expect(Math.abs(last.width - first.width)).toBeLessThanOrEqual(SIZE_TOLERANCE_IN_PIXELS);
});

test('the cards share one lift under the pointer @mouse', async ({ page }) => {
  await page.goto('/');
  const steps = page.getByRole('region', { name: copy.text.howWeFulfillOrdersHeading });
  const videoCard = page.getByRole('region', { name: copy.text.bestSellingProductsHeading });
  await expectLift(videoCard);
  await expect(steps.getByRole('article')).toHaveCount(processSteps.length);
  for (const card of await steps.getByRole('article').all()) {
    await expectLift(card);
  }
});

test('each step of the process moves on its own', async ({ page }) => {
  await page.goto('/');
  for (const { animation, icon, part } of processSteps) {
    const picture = page.locator(`[data-icon="${icon}"]`);
    const moving = picture.locator(`[data-part="${part}"]`);
    await expect(moving).toHaveCSS('animation-name', animation);
    await expect(moving).toHaveCSS('animation-play-state', 'running');
  }
});

for (const path of ['/', '/404.html', '/catalogo', '/produtos/kit-sacolinhas-meninas']) {
  test(`the page ${path} stays inside the screen @mobile-layout @scroll-bounds`, async ({
    page,
  }) => {
    await page.goto(path);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    const main = page.getByRole('main');
    expect(
      await main.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(0);
  });
}

async function expectLift(card: Locator): Promise<void> {
  await card.scrollIntoViewIfNeeded();
  await settle(card.page().locator('html'));
  await card.scrollIntoViewIfNeeded();
  const before = await boxOf(card);
  await card.hover();
  await expect
    .poll(async () => {
      const box = await boxOf(card);
      return before.y - box.y;
    })
    .toBeGreaterThan(HOVER_LIFT_IN_PIXELS);
}

test('the feedback slides again after a tap or a click', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const track = page.locator('[data-part="feedback-carousel"] > [data-looped]');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await carousel.click();
  await page.mouse.move(0, 0);
  await expect(track).toHaveCSS('animation-play-state', 'running');
});

test('the feedback scrolls by hand with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await expect(carousel).toHaveCSS('overflow-x', 'auto');
  await expect(carousel).toHaveCSS('overflow-y', 'hidden');
});
