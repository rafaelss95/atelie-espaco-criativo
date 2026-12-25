import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxesOf, boxOf } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const MISS_IN_PIXELS = 2;
const NAME_COUNT = 2;
const SAMPLE_COUNT = 12;
const SAMPLE_TIME_IN_MILLISECONDS = 40;

test('the pencil of the capybara stays on the letter it writes @safari', async ({ page }) => {
  await openLabel(page);
  const misses: number[] = [];
  await expect(async () => {
    misses.push(...(await labelOf(page).evaluate(pencilMisses)));
    expect(misses.length).toBeGreaterThan(SAMPLE_COUNT);
  }).toPass({ intervals: [SAMPLE_TIME_IN_MILLISECONDS] });
  expect(Math.max(...misses)).toBeLessThan(MISS_IN_PIXELS);
});

test('the capybara writes a name, erases it and writes the other @no-tablet', async ({ page }) => {
  await openLabel(page);
  const [first, second] = await namesOf(page).all();
  await expect.poll(() => first?.evaluate(shownStrokes)).toBeGreaterThan(1);
  await expect(second ?? page.locator('html')).toHaveAttribute('data-written', '', {
    timeout: 20_000,
  });
  await expect(first ?? page.locator('html')).not.toHaveAttribute('data-written');
});

test('the capybara starts over each time the visitor comes back to it @no-tablet', async ({
  page,
}) => {
  await openLabel(page);
  const name = namesOf(page).first();
  await expect.poll(() => name.evaluate(shownStrokes)).toBeGreaterThan(1);
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(labelOf(page)).toHaveAttribute('data-resting', '');
  await expect(page.locator('[data-part="written-name"][data-written]')).toHaveCount(0);
  await labelOf(page).scrollIntoViewIfNeeded();
  await expect(name).toHaveAttribute('data-written', '');
  expect(await name.evaluate(shownStrokes)).toBeLessThanOrEqual(1);
});

test('the capybara rests beside a whole name with reduced motion', async ({ page }) => {
  await openLabel(page);
  const name = namesOf(page).first();
  await expect.poll(() => name.evaluate(shownStrokes)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(name).toHaveAttribute('data-written', '');
  await expect(namesOf(page).last()).not.toHaveAttribute('data-written');
  const strokes = await name.locator('path').count();
  await expect.poll(() => name.evaluate(shownStrokes)).toBe(strokes);
  await expect(labelOf(page).locator('[data-pose][style*="transform"]')).toHaveCount(0);
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the names of the capybara fit the line and stay off the pencil at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(viewport);
    await openLabel(page);
    await expect(namesOf(page)).toHaveCount(NAME_COUNT);
    const label = await boxOf(labelOf(page));
    const point = await boxOf(labelOf(page).locator('[data-part="pencil-point"]'));
    for (const name of await namesOf(page).all()) {
      const box = await boxOf(name);
      expect(box.x).toBeGreaterThan(label.x);
      expect(box.x + box.width).toBeLessThan(point.x);
    }
    for (const box of await boxesOf(labelOf(page).locator('[data-layer]'))) {
      expect(box.x).toBeGreaterThan(label.x);
      expect(box.x + box.width).toBeLessThan(label.x + label.width);
      expect(box.y).toBeGreaterThan(label.y);
      expect(box.y + box.height).toBeLessThan(label.y + label.height);
    }
  });
}

function labelOf(page: Page): Locator {
  return page.locator('[data-part="blank-label"]');
}

function namesOf(page: Page): Locator {
  return labelOf(page).locator('[data-part="written-name"]');
}

async function openLabel(page: Page): Promise<void> {
  await page.goto('/');
  await labelOf(page).scrollIntoViewIfNeeded();
}

function pencilMisses(label: Element): number[] {
  const point = label.querySelector('[data-part="pencil-point"]')?.getBoundingClientRect();
  return [...label.querySelectorAll<SVGPathElement>('[data-written] path')].flatMap((path) => {
    const left = Number(path.style.strokeDashoffset.replace('px', ''));
    const matrix = path.getScreenCTM();
    if (point == null || matrix == null || path.style.visibility === 'hidden' || !(left > 0)) {
      return [];
    }
    const end = path.getPointAtLength(path.getTotalLength() - left).matrixTransform(matrix);
    return [Math.hypot(point.x - end.x, point.y - end.y)];
  });
}

function shownStrokes(name: Element): number {
  return [...name.querySelectorAll('path')].filter(
    (path) => getComputedStyle(path).visibility === 'visible',
  ).length;
}
