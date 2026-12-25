import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const EDGE_COUNT = 2;
const HALF = 0.5;
const INSET_IN_PIXELS = 1;
const TOLERANCE_IN_PIXELS = 0.1;
const WATCH_IN_MILLISECONDS = 800;
const edges = [
  [HALF, 0],
  [HALF, 1],
  [0, HALF],
  [1, HALF],
] as const;
const movingParts = [
  { name: 'a kit card', selector: '[data-part="hero-stage"] [data-part="school-label-link"]' },
  { name: 'a product card', selector: '[data-part="school-label-link"]:has-text("Chaveiro")' },
  { name: 'the story card', selector: '#nossa-historia [data-variant="plain"]' },
  { name: 'the main button', selector: '[data-part="hero-whatsapp"]' },
  { name: 'a question', selector: '[data-part="faq-item"]' },
];

for (const { name, selector } of movingParts) {
  test(`${name} stays lifted with the mouse on its edge @mouse`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const part = page.locator(selector).first();
    await part.scrollIntoViewIfNeeded();
    await settlePage(page);
    for (const [horizontal, vertical] of edges) {
      await page.mouse.move(0, 0);
      await settlePage(page);
      const box = await boxOf(part);
      await page.mouse.move(
        box.x + INSET_IN_PIXELS + (box.width - INSET_IN_PIXELS * EDGE_COUNT) * horizontal,
        box.y + INSET_IN_PIXELS + (box.height - INSET_IN_PIXELS * EDGE_COUNT) * vertical,
      );
      const tops = await part.evaluate(watchTops, WATCH_IN_MILLISECONDS);
      const falls = tops
        .slice(1)
        .filter((top, index) => top > (tops[index] ?? 0) + TOLERANCE_IN_PIXELS);
      expect(falls).toStrictEqual([]);
      expect(tops.at(-1)).toBeLessThan(box.y - INSET_IN_PIXELS);
    }
  });
}

function watchTops(element: Element, duration: number): Promise<number[]> {
  const { promise, resolve } = Promise.withResolvers<number[]>();
  const startTime = performance.now();
  const tops: number[] = [];
  const measure = (): void => {
    tops.push(element.getBoundingClientRect().top);
    if (performance.now() - startTime < duration) {
      requestAnimationFrame(measure);
      return;
    }
    resolve(tops);
  };
  requestAnimationFrame(measure);
  return promise;
}
