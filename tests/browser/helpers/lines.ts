import type { Locator } from '@playwright/test';

export function lineCounts(texts: Locator): Promise<number[]> {
  return texts.evaluateAll((elements) =>
    elements.map((element) => {
      const { height } = element.getBoundingClientRect();
      return Math.round(height / Number(getComputedStyle(element).lineHeight.replace('px', '')));
    }),
  );
}
