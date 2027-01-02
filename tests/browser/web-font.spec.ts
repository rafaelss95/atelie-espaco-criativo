import type { Locator, Page, Route } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const EDGE_IN_PIXELS = 3;

for (const path of ['/', '/catalogo/kit-basico']) {
  test(`a slow font moves nothing on ${path}`, async ({ page }) => {
    const heldFonts: Route[] = [];
    await page.route('**/*.woff2', (route) => {
      heldFonts.push(route);
    });
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const parts = [
      ...(await page.getByRole('banner').getByRole('link').all()),
      page.getByRole('main').getByRole('heading').first(),
      page.getByRole('main').getByRole('link').first(),
    ];
    await expect.poll(() => heldFonts.length).toBeGreaterThan(1);
    const before = await placesOf(parts);
    for (const font of heldFonts) {
      await font.continue();
    }
    await expect.poll(() => hasShopFont(page)).toBe(true);
    const after = await placesOf(parts);
    for (const [index, place] of after.entries()) {
      expect(Math.abs(place - (before[index] ?? 0))).toBeLessThan(EDGE_IN_PIXELS);
    }
  });
}

function hasShopFont(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const [family] = getComputedStyle(document.body).fontFamily.split(',');
    return [...document.fonts].some((face) => face.family === family && face.status === 'loaded');
  });
}

async function placesOf(parts: ReadonlyArray<Locator>): Promise<ReadonlyArray<number>> {
  const boxes = await Promise.all(parts.map((part) => boxOf(part)));
  return boxes.flatMap((box) => [box.height, box.y]);
}
