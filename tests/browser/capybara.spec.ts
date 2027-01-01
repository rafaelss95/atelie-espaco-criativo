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
const SAMPLE_COUNT = 12;
const SAMPLE_TIME_IN_MILLISECONDS = 40;
const wholeRound = { timeout: 20_000 } as const;

test('the pencil of the capybara stays on the letter it writes @safari', async ({ page }) => {
  await openLabel(page);
  const misses: number[] = [];
  await expect(async () => {
    misses.push(...(await pencilAndStrokes(page).evaluateAll(pencilMisses)));
    expect(misses.length).toBeGreaterThan(SAMPLE_COUNT);
  }).toPass({ intervals: [SAMPLE_TIME_IN_MILLISECONDS] });
  expect(Math.max(...misses)).toBeLessThan(MISS_IN_PIXELS);
});

test('the capybara writes a name, erases it and writes it again @no-tablet', async ({ page }) => {
  await openLabel(page);
  const name = nameOf(page);
  const strokes = await strokesOf(name).count();
  await expect.poll(() => strokesOf(name).evaluateAll(countShown), wholeRound).toBe(strokes);
  await expect(name).toHaveAttribute('style', /clip-path/u, wholeRound);
  await expect
    .poll(() => strokesOf(name).evaluateAll(countShown), wholeRound)
    .toBeLessThan(strokes);
  await expect(name).not.toHaveAttribute('style', /clip-path/u);
  await expect.poll(() => strokesOf(name).evaluateAll(countShown), wholeRound).toBe(strokes);
});

test('the capybara starts over each time the visitor comes back to it @no-tablet', async ({
  page,
}) => {
  await openLabel(page);
  const name = nameOf(page);
  await expect.poll(() => strokesOf(name).evaluateAll(countShown)).toBeGreaterThan(1);
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(labelOf(page)).toHaveAttribute('data-resting', '');
  await expect(name).not.toHaveAttribute('data-written');
  await labelOf(page).scrollIntoViewIfNeeded();
  await expect(name).toHaveAttribute('data-written', '');
  expect(await strokesOf(name).evaluateAll(countShown)).toBeLessThanOrEqual(1);
});

test('the capybara rests beside a whole name with reduced motion', async ({ page }) => {
  await openLabel(page);
  const name = nameOf(page);
  await expect.poll(() => strokesOf(name).evaluateAll(countShown)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(name).toHaveAttribute('data-written', '');
  const strokes = await strokesOf(name).count();
  await expect.poll(() => strokesOf(name).evaluateAll(countShown)).toBe(strokes);
  await expect(labelOf(page).locator('[data-pose][style*="transform"]')).toHaveCount(0);
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the name of the capybara fits the line and stays off the pencil at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(viewport);
    await openLabel(page);
    const label = await boxOf(labelOf(page));
    const point = await boxOf(labelOf(page).locator('[data-part="pencil-point"]'));
    const name = await boxOf(nameOf(page));
    expect(name.x).toBeGreaterThan(label.x);
    expect(name.x + name.width).toBeLessThan(point.x);
    for (const box of await boxesOf(labelOf(page).locator('[data-layer]'))) {
      expect(box.x).toBeGreaterThan(label.x);
      expect(box.x + box.width).toBeLessThan(label.x + label.width);
      expect(box.y).toBeGreaterThan(label.y);
      expect(box.y + box.height).toBeLessThan(label.y + label.height);
    }
  });
}

function countShown(strokes: ReadonlyArray<Element>): number {
  return strokes.filter((stroke) => getComputedStyle(stroke).visibility === 'visible').length;
}

function labelOf(page: Page): Locator {
  return page.locator('[data-part="blank-label"]');
}

function nameOf(page: Page): Locator {
  return labelOf(page).locator('[data-part="written-name"]');
}

async function openLabel(page: Page): Promise<void> {
  await page.goto('/');
  await labelOf(page).scrollIntoViewIfNeeded();
}

function pencilAndStrokes(page: Page): Locator {
  return labelOf(page).locator('[data-part="pencil-point"], [data-written] path');
}

function pencilMisses(parts: ReadonlyArray<HTMLElement | SVGElement>): number[] {
  const point = parts.find((part) => part.dataset.part === 'pencil-point')?.getBoundingClientRect();
  return parts.flatMap((path) => {
    if (point == null || !(path instanceof SVGPathElement)) {
      return [];
    }
    const left = Number(path.style.strokeDashoffset.replace('px', ''));
    const matrix = path.getScreenCTM();
    if (matrix == null || path.style.visibility === 'hidden' || !(left > 0)) {
      return [];
    }
    const end = path.getPointAtLength(path.getTotalLength() - left).matrixTransform(matrix);
    return [Math.hypot(point.x - end.x, point.y - end.y)];
  });
}

function strokesOf(name: Locator): Locator {
  return name.locator('path');
}
