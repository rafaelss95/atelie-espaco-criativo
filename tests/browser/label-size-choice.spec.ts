import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const CHOICE_GROUP_COUNT = 2;
const EDGE_IN_PIXELS = 1;
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const materials = [
  { name: 'Papel fotográfico', use: 'Ideal para itens não laváveis.' },
  { name: 'Vinil lavável', use: 'Ideal para itens laváveis.' },
];
const sizes = [
  { text: 'P 40 etiquetas 2x5 cm', use: copy.text.labelSizeSmallUse },
  { text: 'M 20 etiquetas 3x5 cm', use: copy.text.labelSizeMediumUse },
  { text: 'G 8 etiquetas 6x8 cm', use: copy.text.labelSizeLargeUse },
];

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`a choice tells its use without moving the page at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    const form = page.locator('[data-part="label-form"]');
    const { height } = await boxOf(form);
    const groups = [
      { legend: copy.text.schoolLabelSizeLabel, options: sizes.map(({ use }) => use) },
      { legend: copy.text.schoolLabelMaterialLabel, options: materials.map(({ use }) => use) },
    ];
    for (const { legend, options } of groups) {
      const group = form.getByRole('group', { exact: true, name: legend });
      const uses = group.locator('[data-part="choice-use"]').filter({ visible: true });
      for (const [index, use] of options.entries()) {
        await group.getByRole('radio').nth(index).check();
        await expect(uses).toHaveText([use]);
        const formBox = await boxOf(form);
        expect(Math.abs(formBox.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      }
    }
  });
}

test('the sizes go from the small one to the large one', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  await expect(group.locator('[data-part="choice-face"]')).toHaveText(
    sizes.map(({ text }) => text),
  );
  await expect(group.getByRole('radio').first()).toBeChecked();
});

test('the sizes of the loose sheet open their comparison', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await page
    .getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel })
    .getByRole('button', { name: copy.text.labelSizesLink })
    .click();
  await expect(page.getByRole('dialog', { name: copy.text.labelSizesLink })).toBeVisible();
});

test('the loose sheet tells the amounts once', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="school-label-facts"]')).toHaveCount(0);
  await expect(page.locator('[data-part="label-form"]').getByRole('group')).toHaveCount(
    CHOICE_GROUP_COUNT,
  );
});
