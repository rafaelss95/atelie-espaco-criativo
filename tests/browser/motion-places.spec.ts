import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { openPhoto } from '#tests/browser/helpers/item-gallery';
import { settlePage } from '#tests/browser/helpers/motion';

const freeParts = ['gallery-hint', 'picture-loading', 'school-child'];
const homeParts = ['kits', 'label-size', 'label-size-pile', 'student-call'];
const itemPaths = [
  '/catalogo/adesivo-de-vinil',
  '/catalogo/cartela-avulsa',
  '/catalogo/chaveiro',
  '/catalogo/kit-basico',
];
const PLACE_TOLERANCE_IN_PIXELS = 1;

test('the labels of the home page rest in the same place with and without motion @safari', async ({
  page,
}) => {
  const parts = page.locator(selectorOf(homeParts));
  await expectSamePlaces(page, '/', async () => {
    await holdCarousel(page);
    return parts;
  });
});

test('the photo of a size rests in the same place with and without motion @safari', async ({
  page,
}) => {
  await expectSamePlaces(page, '/', async () => {
    await page.getByRole('button', { name: copy.text.labelUsesLink }).first().click();
    return page.getByRole('dialog');
  });
});

for (const path of itemPaths) {
  test(`every part of ${path} rests in the same place with and without motion @safari`, async ({
    page,
  }) => {
    await expectSamePlaces(page, path, () => Promise.resolve(page.locator('body')));
  });

  test(`the enlarged photo of ${path} rests in the same place with and without motion @safari`, async ({
    page,
  }) => {
    await expectSamePlaces(page, path, () => openPhoto(page));
  });
}

async function expectSamePlaces(
  page: Page,
  path: string,
  open: () => Promise<Locator>,
): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  const places = await placesIn(await open());
  expect(places).not.toStrictEqual([]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(path);
  const parts = await open();
  await expect.poll(async () => movedParts(places, await placesIn(parts))).toStrictEqual([]);
}

async function holdCarousel(page: Page): Promise<void> {
  const carousel = page.locator('[data-part="kit-carousel"]');
  await carousel.getByRole('link').first().focus();
  await carousel.focus();
}

function movedParts(places: ReadonlyArray<Place>, others: ReadonlyArray<Place>): string[] {
  const moved = places.flatMap(({ name, sides }, index) => {
    const other = others[index];
    const isAtRest =
      other?.name === name &&
      sides.every((side, sideIndex) => {
        const distance = Math.abs(side - (other.sides[sideIndex] ?? Number.POSITIVE_INFINITY));
        return distance <= PLACE_TOLERANCE_IN_PIXELS;
      });
    return isAtRest ? [] : [`${name} ${sides.join(' ')} / ${other?.sides.join(' ') ?? 'gone'}`];
  });
  return places.length === others.length ? moved : [...moved, 'another number of parts'];
}

async function placesIn(parts: Locator): Promise<ReadonlyArray<Place>> {
  await settlePage(parts.page());
  return parts.locator('*').evaluateAll((elements, freeNames) => {
    const freeElements = elements.filter((element) =>
      freeNames.includes(element.dataset.part ?? ''),
    );
    return elements.flatMap((element) => {
      if (freeElements.some((part) => part.contains(element))) {
        return [];
      }
      const box = element.getBoundingClientRect();
      const name = element.dataset.part ?? element.tagName;
      return [{ name, sides: [box.x, box.y, box.width, box.height] }];
    });
  }, freeParts);
}

function selectorOf(parts: ReadonlyArray<string>): string {
  return parts.map((part) => `[data-part="${part}"]`).join(', ');
}

type Place = { name: string; sides: ReadonlyArray<number> };
