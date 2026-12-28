import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { labelOrderName, schoolLabelClass } from '#source/copy';
import { boxesOf, boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { crowdedOrder, emptyOrder, fillOrder } from '#tests/browser/helpers/order-fields';
import { orderMessage } from '#tests/browser/helpers/order-message';
import { desktopViewport, phoneViewport, tabletViewport } from '#tests/browser/helpers/viewports';

const PAGE_PATH = '/catalogo/adesivo-de-vinil';
const PILE = '[data-part="sticker-pile"]';
const amounts = [
  { count: 2, name: '2 unidades' },
  { count: 5, name: '5 unidades' },
] as const;
const EXAMPLE_PATTERN = /^Helena3ª série AEscola ?Machado ?de ?Assis$/u;
const HALF = 0.5;
const NAMES = '[data-part="sticker-name"]';
const STICKER_COUNT = 7;

test('each amount of stickers shows as many stickers in its card on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(PAGE_PATH);
  const cards = page.locator('[data-part="option-content"]');
  await expect(cards).toHaveCount(amounts.length);
  for (const [index, { count, name }] of amounts.entries()) {
    const face = cards.nth(index);
    const stickers = await boxesOf(face.locator(`${PILE} img`));
    const card = await boxOf(face);
    const title = await boxOf(face.getByText(name));
    expect(stickers).toHaveLength(count);
    for (const sticker of stickers) {
      expect(sticker.x).toBeGreaterThan(card.x);
      expect(sticker.x + sticker.width).toBeLessThan(card.x + card.width);
      expect(sticker.y).toBeGreaterThan(card.y);
      expect(sticker.y + sticker.height).toBeLessThanOrEqual(title.y);
    }
  }
});

for (const viewport of [tabletViewport, phoneViewport]) {
  test(`the amounts have only words at ${String(viewport.width)} pixels and bring no drawing @no-tablet`, async ({
    page,
  }) => {
    const drawings: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('blank-sticker')) {
        drawings.push(request.url());
      }
    });
    await page.setViewportSize(viewport);
    await page.goto(PAGE_PATH);
    await page
      .locator('[data-part="item-form"] [data-part="radio-group"]')
      .scrollIntoViewIfNeeded();
    await expect(page.locator('[data-part="student-checkbox"]').getByRole('img')).toBeVisible();
    await expect(page.locator(PILE).filter({ visible: true })).toHaveCount(0);
    expect(drawings).toEqual([]);
  });
}

test('the stickers follow the name, the school, and the class while they are typed @safari @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(PAGE_PATH);
  await expectNames(page, EXAMPLE_PATTERN);
  await page.locator('[name="person-class"]').pressSequentially('a1');
  await expectNames(page, /^NomeA1Escola$/u);
  await page.locator('[name="person-name"]').pressSequentially('rafael');
  await expectNames(page, /^RafaelA1Escola$/u);
  await page.locator('[name="person-school"]').pressSequentially('girassol');
  await expectNames(page, /^RafaelA1Girassol$/u);
  await fillOrder(page, { ...emptyOrder, name: 'Rafael' });
  await expectNames(page, /^RafaelTurmaEscola$/u);
  await fillOrder(page, emptyOrder);
  await expectNames(page, EXAMPLE_PATTERN);
});

test('a long order stays inside the stickers @safari @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(PAGE_PATH);
  await fillOrder(page, crowdedOrder);
  await expectNames(page, /^Maria/u);
  const places = page.locator('[data-part="sticker-place"]');
  await expect(places).toHaveCount(STICKER_COUNT);
  for (const place of await places.all()) {
    const sticker = await boxOf(place.getByRole('img', { includeHidden: true }));
    const { left, top } = centerOf(sticker);
    for (const line of await boxesOf(place.locator('text'))) {
      const reach = Math.max(left - line.x, line.x + line.width - left);
      expect(reach).toBeLessThan(sticker.width * HALF);
      expect(Math.abs(centerOf(line).top - top)).toBeLessThan(sticker.height * HALF * HALF);
    }
  }
});

test('the capital letters reach the message at once and the field after it @safari', async ({
  page,
}) => {
  await page.goto(PAGE_PATH);
  const name = page.locator('[name="person-name"]');
  const schoolClass = page.locator('[name="person-class"]');
  await name.pressSequentially('rafael da silva');
  await expect(name).toHaveValue('rafael da silva');
  await expect.poll(() => orderMessage(page)).toContain(labelOrderName('Rafael da Silva'));
  await schoolClass.pressSequentially('2ª série b');
  await expect(name).toHaveValue('Rafael da Silva');
  await expect(schoolClass).toHaveValue('2ª série b');
  await expect.poll(() => orderMessage(page)).toContain(schoolLabelClass('2ª série B'));
  await schoolClass.blur();
  await expect(schoolClass).toHaveValue('2ª série B');
});

test('a letter typed in the middle of a name keeps the cursor in its place', async ({ page }) => {
  await page.goto(PAGE_PATH);
  const name = page.locator('[name="person-name"]');
  await name.pressSequentially('rafal');
  await name.press('ArrowLeft');
  await name.pressSequentially('e');
  await name.pressSequentially('l');
  await expect(name).toHaveValue('rafaell');
});

async function expectNames(page: Page, text: RegExp): Promise<void> {
  await expect(page.locator(NAMES)).toHaveText(Array.from({ length: STICKER_COUNT }, () => text));
}
