import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { desktopViewport, narrowPhoneViewport } from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1.5;
const SUPPLY_COUNT = 9;

for (const viewport of [desktopViewport, narrowPhoneViewport]) {
  test(`the pile of labels keeps one scale at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const main = page.getByRole('main');
    const measureTexts = await main.locator('[data-part="label-size-measure"]').allTextContents();
    const centimeters = measureTexts.flatMap((text) => [...text.matchAll(/\d+/gu)].map(Number));
    const sides = await sidesOf(main.locator('[data-part="label-size-picture"]'));
    expect(centimeters).toHaveLength(sides.length);
    const pixelsPerCentimeter = Math.max(...sides) / Math.max(...centimeters);
    for (const [index, side] of sides.entries()) {
      const expected = (centimeters[index] ?? 0) * pixelsPerCentimeter;
      expect(Math.abs(side - expected)).toBeLessThan(EDGE_IN_PIXELS);
    }
  });

  test(`the supplies keep one scale at ${String(viewport.width)} pixels`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const supplies = page.getByRole('main').locator('[data-part="label-size-supply"]');
    await expect(supplies).toHaveCount(SUPPLY_COUNT);
    const stretches = await supplies.evaluateAll((elements) =>
      elements.map((element) => {
        const { height, width } = element.getBoundingClientRect();
        const drawnWidth = Number(element.getAttribute('width'));
        const drawnHeight = Number(element.getAttribute('height'));
        return { height, stretch: Math.abs(width - (height * drawnWidth) / drawnHeight) };
      }),
    );
    const [firstSupply] = stretches;
    for (const { height, stretch } of stretches) {
      expect(Math.abs(height - (firstSupply?.height ?? 0))).toBeLessThan(EDGE_IN_PIXELS);
      expect(stretch).toBeLessThan(EDGE_IN_PIXELS);
    }
  });
}

function sidesOf(stickers: Locator): Promise<number[]> {
  return stickers.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const { height, width } = getComputedStyle(element);
      return [height, width].map((side) => Number(side.replace('px', '')));
    }),
  );
}
