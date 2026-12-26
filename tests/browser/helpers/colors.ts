import type { Locator } from '@playwright/test';

const CHANNEL_CURVE = 2.2;
const CHANNEL_LIMIT = 255;
const GLARE = 0.05;
export const TRANSPARENT = 'rgba(0, 0, 0, 0)';
const lightShares = { blue: 0.0722, green: 0.7152, red: 0.2126 };

export function contrastOf(one: string, other: string): number {
  const lights = [lightOf(one), lightOf(other)];
  return (Math.max(...lights) + GLARE) / (Math.min(...lights) + GLARE);
}

export function partsThatEaseColor(root: Locator): Promise<string[]> {
  return root.evaluate((element) =>
    [element, ...element.querySelectorAll('*')].flatMap((part) => {
      const { transitionDuration, transitionProperty } = getComputedStyle(part);
      const easesColor = transitionDuration !== '0s' && /all|color/u.test(transitionProperty);
      return easesColor ? [part.id] : [];
    }),
  );
}

export function styleOf(locator: Locator, property: string): Promise<string> {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

function lightOf(color: string): number {
  const [red = 0, green = 0, blue = 0] = (color.match(/\d+/gu) ?? []).map(
    (channel) => (Number(channel) / CHANNEL_LIMIT) ** CHANNEL_CURVE,
  );
  return red * lightShares.red + green * lightShares.green + blue * lightShares.blue;
}
