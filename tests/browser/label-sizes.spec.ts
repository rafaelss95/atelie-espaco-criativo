import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { desktopViewport, narrowPhoneViewport } from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1.5;
const stickerGroups = [
  { copies: 1, part: 'label-size-picture', title: 'pile of labels' },
  { copies: 3, part: 'label-size-supply-label', title: 'labels on the supplies' },
];

for (const viewport of [desktopViewport, narrowPhoneViewport]) {
  for (const { copies, part, title } of stickerGroups) {
    test(`the ${title} keeps one scale at ${String(viewport.width)} pixels`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const main = page.getByRole('main');
      const measureTexts = await main.locator('[data-part="label-size-measure"]').allTextContents();
      const centimeters = measureTexts.flatMap((text) => {
        const sides = [...text.matchAll(/\d+/gu)].map(Number);
        return Array.from({ length: copies }, () => sides).flat();
      });
      const sides = await sidesOf(main.locator(`[data-part="${part}"]`));
      expect(centimeters).toHaveLength(sides.length);
      const pixelsPerCentimeter = Math.max(...sides) / Math.max(...centimeters);
      for (const [index, side] of sides.entries()) {
        const expected = (centimeters[index] ?? 0) * pixelsPerCentimeter;
        expect(Math.abs(side - expected)).toBeLessThan(EDGE_IN_PIXELS);
      }
    });
  }
}

function sidesOf(stickers: Locator): Promise<number[]> {
  return stickers.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const { height, width } = getComputedStyle(element);
      return [height, width].map((side) => Number(side.replace('px', '')));
    }),
  );
}
