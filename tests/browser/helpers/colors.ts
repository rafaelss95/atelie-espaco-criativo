import type { Locator } from '@playwright/test';

export const TRANSPARENT = 'rgba(0, 0, 0, 0)';

export function styleOf(locator: Locator, property: string): Promise<string> {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}
