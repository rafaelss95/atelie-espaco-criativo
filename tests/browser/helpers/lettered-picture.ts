import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import type { LabelText } from '#source/label-name-lines';
import { LabelFont } from '#source/label-font';
import { boxOf } from '#tests/browser/helpers/boxes';

const EDGE_IN_PIXELS = 1.5;
const WHOLE_IN_PERCENT = 100;
const cropsByPicture = new Map<string, ReadonlyArray<Crop>>([
  [
    'basic-kit',
    [
      { height: 918, left: 0, top: 0, width: 918 },
      { height: 1600, left: 0, top: -430, width: 918 },
    ],
  ],
  [
    'complete-kit',
    [
      { height: 700, left: 0, top: 0, width: 760 },
      { height: 1448, left: -290, top: -400, width: 1086 },
    ],
  ],
  [
    'ideal-kit',
    [
      { height: 888, left: 0, top: 0, width: 1086 },
      { height: 1186, left: 372, top: -294, width: 714 },
    ],
  ],
  ['keychain', [{ height: 1402, left: 0, top: 0, width: 1122 }]],
  ['loose-sheet', [{ height: 1312, left: 0, top: 0, width: 1199 }]],
  ['mixed-sheet', [{ height: 1358, left: 0, top: 0, width: 1810 }]],
  [
    'nursery-kit',
    [
      { height: 760, left: 0, top: 0, width: 738 },
      { height: 1286, left: 0, top: -306, width: 738 },
    ],
  ],
  ['vinyl-sticker', [{ height: 1402, left: 0, top: 0, width: 1122 }]],
]);
const emptyCrop = { height: 1, left: 0, top: 0, width: 1 };

export async function expectLetteredPicture(
  gallery: Locator,
  { name, schoolClass }: LabelText,
): Promise<void> {
  const picture = letteredPictureOf(gallery);
  await expect(picture).toHaveAttribute('data-shown');
  for (const [field, text] of Object.entries({ class: schoolClass, name })) {
    const labels = picture.locator(`[data-part="lettering-field"][data-field="${field}"]`);
    const count = await labels.count();
    expect(count).toBeGreaterThan(0);
    await expect(labels).toHaveText(
      Array.from({ length: count }, () => text),
      { ignoreCase: true },
    );
  }
}

export async function expectLettersInPlace(gallery: Locator): Promise<void> {
  const picture = letteredPictureOf(gallery);
  const photo = picture.locator('[data-part="blank-label-picture"]');
  const frame = await boxOf(photo);
  const drawing = await photo.evaluate(readDrawing);
  const [leftShare = 0, topShare = 0] = drawing.position
    .split(' ')
    .map((share) => Number(share.replace('%', '')) / WHOLE_IN_PERCENT);
  const pictureName = await picture.getAttribute('data-picture');
  const { height, left, top, width } = shownCrop(pictureName ?? '', drawing.ratio);
  const scale = Math.max(frame.height / height, frame.width / width);
  const letters = await picture
    .locator('[data-part="label-lettering"]')
    .evaluate(readPlace, { left, top });
  const place = {
    left: frame.x + (frame.width - width * scale) * leftShare,
    top: frame.y + (frame.height - height * scale) * topShare,
  };
  expect(Math.abs(letters.left - place.left)).toBeLessThan(EDGE_IN_PIXELS);
  expect(Math.abs(letters.top - place.top)).toBeLessThan(EDGE_IN_PIXELS);
  expect(Math.abs(letters.scale - scale) * width).toBeLessThan(EDGE_IN_PIXELS);
}

export function letteredPictureOf(gallery: Locator): Locator {
  return gallery.locator('[data-part="lettered-picture"]');
}

export async function loadedLabelFonts(page: Page): Promise<ReadonlyArray<string>> {
  const families = await page.evaluate(() =>
    [...document.fonts].map(({ family, status }) => (status === 'loaded' ? family : '')),
  );
  return Object.values(LabelFont).filter((font) =>
    families.some((family) => family.includes(font)),
  );
}

function readDrawing(photo: HTMLElement | SVGElement): Drawing {
  const { naturalHeight, naturalWidth } =
    photo instanceof HTMLImageElement ? photo : { naturalHeight: 1, naturalWidth: 0 };
  return { position: getComputedStyle(photo).objectPosition, ratio: naturalWidth / naturalHeight };
}

function readPlace(lettering: HTMLElement | SVGElement, { left, top }: Corner): Place {
  const matrix = lettering instanceof SVGSVGElement ? lettering.getScreenCTM() : null;
  const corner = new DOMPoint(left, top).matrixTransform(matrix ?? undefined);
  return { left: corner.x, scale: matrix?.a ?? 0, top: corner.y };
}

function shownCrop(pictureName: string, ratio: number): Crop {
  const distanceOf = ({ height, width }: Crop): number => Math.abs(width / height - ratio);
  const crops = cropsByPicture.get(pictureName) ?? [];
  const [crop] = crops.toSorted((one, other) => distanceOf(one) - distanceOf(other));
  return crop ?? emptyCrop;
}

type Corner = { left: number; top: number };

type Crop = { height: number; left: number; top: number; width: number };

type Drawing = { position: string; ratio: number };

type Place = { left: number; scale: number; top: number };
