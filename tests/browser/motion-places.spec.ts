import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { openPhoto } from '#tests/browser/helpers/label-gallery';
import { settlePage } from '#tests/browser/helpers/motion';

const freeParts = ['gallery-hint', 'picture-loading', 'school-child'];
const homeParts = ['kits', 'label-size', 'label-size-pile', 'student-call'];
const itemPaths = [
  '/catalogo/adesivo-de-vinil',
  '/catalogo/cartela-avulsa',
  '/catalogo/chaveiro',
  '/catalogo/kit-basico',
];

test('the labels of the home page rest in the same place with and without motion @safari', async ({
  page,
}) => {
  const parts = page.locator(selectorOf(homeParts));
  await expectSamePlaces(page, '/', () => Promise.resolve(parts));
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
  await expect.poll(() => placesIn(parts)).toStrictEqual(places);
}

async function placesIn(parts: Locator): Promise<string[]> {
  await settlePage(parts.page());
  return parts.locator('*').evaluateAll(
    (elements, selector) =>
      elements.flatMap((element) => {
        if (element.closest(selector) != null) {
          return [];
        }
        const box = element.getBoundingClientRect();
        const place = [box.x, box.y, box.width, box.height].map((value) => Math.round(value));
        const name = element.closest<HTMLElement>('[data-part]')?.dataset.part ?? element.tagName;
        return [`${name} ${place.join(' ')}`];
      }),
    selectorOf(freeParts),
  );
}

function selectorOf(parts: ReadonlyArray<string>): string {
  return parts.map((part) => `[data-part="${part}"]`).join(', ');
}
