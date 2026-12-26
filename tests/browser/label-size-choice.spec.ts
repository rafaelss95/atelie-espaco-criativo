import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage, withoutMotion } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  laptopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const CARD_LISTS =
  '[data-part="label-form"] [data-part="radio-group-buttons"], [data-part="included-sizes-list"]';
const CLEAR_SPACE_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 1;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const betweenViewports = [
  { height: 1024, width: 730 },
  { height: 1180, width: 820 },
  { height: 768, width: 970 },
  laptopViewport,
];
const phoneViewports = [narrowPhoneViewport, smallPhoneViewport, phoneViewport, largePhoneViewport];
const facesBySlug = {
  'cartela-avulsa-mista': ['P 8 etiquetas 2x5 cm', 'M 6 etiquetas 3x5 cm', 'G 4 etiquetas 6x8 cm'],
  'kit-basico': ['P 30 etiquetas 2x5 cm', 'M 12 etiquetas 3x5 cm', 'G 11 etiquetas 6x8 cm'],
};
const groups = [
  {
    legend: copy.text.schoolLabelSizeLabel,
    uses: [
      copy.text.labelSizeSmallCardUse,
      copy.text.labelSizeMediumCardUse,
      copy.text.labelSizeLargeCardUse,
    ],
  },
  {
    legend: copy.text.schoolLabelMaterialLabel,
    uses: ['Ideal para itens não laváveis.', 'Ideal para itens laváveis.'],
  },
];

test.use(withoutMotion);

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each choice tells its use in its card at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    for (const { legend, uses } of groups) {
      const group = page.getByRole('group', { exact: true, name: legend });
      const lines = group.locator('[data-part="option-use"]');
      await expect(lines).toHaveText(uses);
      const firstBox = await boxOf(lines.first());
      const lastBox = await boxOf(lines.last());
      expect(Math.abs(firstBox.y - lastBox.y)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

for (const viewport of [phoneViewports, betweenViewports].flat()) {
  test(`the uses of a group take the same number of lines at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-basico']) {
      await page.goto(`/catalogo/${slug}`);
      await settlePage(page);
      for (const cards of await page.locator(CARD_LISTS).all()) {
        const uses = await lineCounts(cards.locator('[data-part="option-use"]'));
        expect(uses).not.toHaveLength(0);
        expect(new Set(uses).size).toBe(1);
      }
    }
  });
}

test('the sizes go from the small one to the large one', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  await expect(group.locator('[data-part="option-content"]')).toContainText([
    'P 40 etiquetas 2x5 cm',
    'M 20 etiquetas 3x5 cm',
    'G 8 etiquetas 6x8 cm',
  ]);
  await expect(group.getByRole('radio').first()).toBeChecked();
});

test('the choices of the loose sheet hold nothing but their cards', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const choices = page.locator('[data-part="label-form"]').getByRole('group');
  await expect(choices).not.toHaveCount(0);
  await expect(choices.getByRole('button')).toHaveCount(0);
});

test('the loose sheet asks for its material before its size', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="label-form"] [data-part="option-heading"]')).toHaveText([
    copy.text.schoolLabelMaterialLabel,
    copy.text.schoolLabelSizeLabel,
  ]);
});

test('the loose sheet tells the amounts once', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="included-sizes"]')).toHaveCount(0);
});

test('the top of a sheet names every material of its choices', async ({ page }) => {
  for (const path of [SHEET_PATH, '/catalogo/cartela-avulsa-mista']) {
    await page.goto(path);
    await expect(page.locator('[data-part="label-material"]')).toContainText(
      'Papel fotográfico ou vinil lavável',
    );
  }
});

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the check stays clear of its neighbors at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
    const check = await boxOf(group.locator('[data-part="radio-button-check"]').first());
    const nextFace = await boxOf(group.locator('[data-part="option-content"]').nth(1));
    const title = await boxOf(group.locator('[data-part="option-heading"]'));
    expect(nextFace.x - check.x - check.width).toBeGreaterThanOrEqual(CLEAR_SPACE_IN_PIXELS);
    expect(check.y - title.y - title.height).toBeGreaterThanOrEqual(CLEAR_SPACE_IN_PIXELS);
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`every title keeps one distance to its cards at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const distances: number[] = [];
    for (const slug of [
      'cartela-avulsa',
      'cartela-avulsa-mista',
      'kit-basico',
      'adesivo-de-vinil',
    ]) {
      await page.goto(`/catalogo/${slug}`);
      await settlePage(page);
      for (const cards of await page.locator(CARD_LISTS).all()) {
        const title = await boxOf(
          cards.locator('xpath=preceding::*[@data-part="option-heading"][1]'),
        );
        const { y: top } = await boxOf(cards.locator('[data-part="option-content"]').first());
        distances.push(top - title.y - title.height);
      }
    }
    expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

test('the mixed sheet and the kits show the cards of the loose sheet with nothing to choose', async ({
  page,
}) => {
  for (const [slug, faces] of Object.entries(facesBySlug)) {
    await page.goto(`/catalogo/${slug}`);
    const facts = page.locator('[data-part="included-sizes"]');
    await expect(facts.getByRole('listitem').locator('[data-part="option-content"]')).toContainText(
      faces,
    );
    await expect(facts.getByRole('radio')).toHaveCount(0);
    await expect(facts.locator('[data-part="radio-button-check"]')).toHaveCount(0);
  }
});
