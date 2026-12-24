import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const CHOICE_GROUP_COUNT = 2;
const CLEAR_SPACE_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 1;
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const visitedSizes = ['8 etiquetas', '40 etiquetas', '20 etiquetas'];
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

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each choice tells its use in its card at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    for (const { legend, uses } of groups) {
      const group = page.getByRole('group', { exact: true, name: legend });
      const lines = group.locator('[data-part="choice-use"]');
      await expect(lines).toHaveText(uses);
      const firstBox = await boxOf(lines.first());
      const lastBox = await boxOf(lines.last());
      expect(Math.abs(firstBox.y - lastBox.y)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

for (const viewport of phoneViewports) {
  test(`the uses of a group take the same number of lines at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-basico']) {
      await page.goto(`/etiquetas/${slug}`);
      await settlePage(page);
      for (const cards of await page.locator('[data-part="choice-cards"]').all()) {
        const uses = await cards.locator('[data-part="choice-use"]').evaluateAll(countLines);
        expect(uses).not.toHaveLength(0);
        expect(new Set(uses).size).toBe(1);
      }
    }
  });
}

test('the sizes go from the small one to the large one', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  await expect(group.locator('[data-part="choice-face"]')).toContainText([
    'P 40 etiquetas 2x5 cm',
    'M 20 etiquetas 3x5 cm',
    'G 8 etiquetas 6x8 cm',
  ]);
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

test('the loose sheet asks for its material before its size', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="label-form"] [data-part="choice-title"]')).toHaveText([
    copy.text.schoolLabelMaterialLabel,
    copy.text.schoolLabelSizeLabel,
  ]);
});

test('the loose sheet tells the amounts once', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="school-label-facts"]')).toHaveCount(0);
  await expect(page.locator('[data-part="label-form"]').getByRole('group')).toHaveCount(
    CHOICE_GROUP_COUNT,
  );
});

test('the frame slides to the chosen card and rests on it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(SHEET_PATH);
  await settlePage(page);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  const frame = group.locator('[data-part="choice-frame"]');
  const faces = group.locator('[data-part="choice-face"]');
  await expect(frame).not.toHaveCSS('transition-duration', '0s');
  for (const size of visitedSizes) {
    await group.getByRole('radio', { name: size }).check();
    await expect
      .poll(async () => {
        const frameBox = await boxOf(frame);
        const faceBox = await boxOf(faces.filter({ hasText: size }));
        return Math.abs(frameBox.x - faceBox.x) + Math.abs(frameBox.width - faceBox.width);
      })
      .toBeLessThanOrEqual(EDGE_IN_PIXELS);
  }
});

test('the frame changes card at once for who asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(SHEET_PATH);
  await expect(page.locator('[data-part="choice-frame"]').first()).toHaveCSS(
    'transition-duration',
    '0s',
  );
});

test('the sheets leave the description out of the top', async ({ page }) => {
  const description = page.locator('[data-part="label-description"]');
  await page.goto(SHEET_PATH);
  await expect(description).toHaveCount(0);
  await page.goto('/etiquetas/adesivo-de-vinil');
  await expect(description).toBeVisible();
});

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the check stays clear of its neighbors at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(SHEET_PATH);
    await settlePage(page);
    const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
    const check = await boxOf(group.locator('[data-part="choice-check"]'));
    const nextFace = await boxOf(group.locator('[data-part="choice-face"]').nth(1));
    const guide = await boxOf(group.getByText(copy.text.labelSizesLink, { exact: true }).first());
    expect(nextFace.x - check.x - check.width).toBeGreaterThanOrEqual(CLEAR_SPACE_IN_PIXELS);
    expect(check.y - guide.y - guide.height).toBeGreaterThanOrEqual(CLEAR_SPACE_IN_PIXELS);
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`every title keeps one distance to its cards at ${String(viewport.width)} pixels`, async ({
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
      await page.goto(`/etiquetas/${slug}`);
      await settlePage(page);
      for (const cards of await page.locator('[data-part="choice-cards"]').all()) {
        const title = await boxOf(
          cards.locator('xpath=preceding::*[@data-part="choice-title"][1]'),
        );
        const { y: top } = await boxOf(cards.locator('[data-part="choice-face"]').first());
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
    await page.goto(`/etiquetas/${slug}`);
    const facts = page.locator('[data-part="school-label-facts"]');
    await expect(facts.getByRole('listitem').locator('[data-part="choice-face"]')).toContainText(
      faces,
    );
    await expect(facts.getByRole('radio')).toHaveCount(0);
    await expect(facts.locator('[data-part="choice-check"]')).toHaveCount(0);
  }
});

function countLines(texts: ReadonlyArray<Element>): number[] {
  return texts.map((text) => {
    const lineHeight = Number(getComputedStyle(text).lineHeight.replace('px', ''));
    return Math.round(text.getBoundingClientRect().height / lineHeight);
  });
}
