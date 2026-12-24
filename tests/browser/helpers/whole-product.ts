import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const EDGE_IN_PIXELS = 1;
const PHOTO_HEIGHT_IN_PIXELS = 1402;
const PHOTO_WIDTH_IN_PIXELS = 1122;
const WHOLE_IN_PERCENT = 100;
export const products = [
  {
    area: { bottom: 956, left: 278, right: 880, top: 348 },
    name: 'Adesivo vinil',
    slug: 'adesivo-de-vinil',
  },
  { area: { bottom: 1027, left: 302, right: 814, top: 75 }, name: 'Chaveiro', slug: 'chaveiro' },
];

export async function expectWholeProduct(place: Locator, area: ProductArea): Promise<void> {
  const picture = place.locator('[data-part="school-label-picture"]').first();
  await expect(picture).toHaveCSS('object-fit', 'cover');
  const frame = await boxOf(picture);
  const note = await boxOf(place.locator('[data-part="picture-note"]').filter({ visible: true }));
  const product = await shownArea(picture, area);
  expect(product.left).toBeGreaterThanOrEqual(frame.x);
  expect(product.right).toBeLessThanOrEqual(frame.x + frame.width);
  expect(product.top).toBeGreaterThanOrEqual(frame.y);
  expect(product.bottom).toBeLessThanOrEqual(note.y + EDGE_IN_PIXELS);
}

export async function shownArea(picture: Locator, area: ProductArea): Promise<ProductArea> {
  const frame = await boxOf(picture);
  const position = await picture.evaluate(readPosition);
  const [leftShare = 0, topShare = 0] = position
    .split(' ')
    .map((share) => Number(share.replace('%', '')) / WHOLE_IN_PERCENT);
  const scale = Math.max(
    frame.height / PHOTO_HEIGHT_IN_PIXELS,
    frame.width / PHOTO_WIDTH_IN_PIXELS,
  );
  const left = frame.x - (PHOTO_WIDTH_IN_PIXELS * scale - frame.width) * leftShare;
  const top = frame.y - (PHOTO_HEIGHT_IN_PIXELS * scale - frame.height) * topShare;
  return {
    bottom: top + area.bottom * scale,
    left: left + area.left * scale,
    right: left + area.right * scale,
    top: top + area.top * scale,
  };
}

function readPosition(picture: Element): string {
  return getComputedStyle(picture).objectPosition;
}

type ProductArea = { bottom: number; left: number; right: number; top: number };
