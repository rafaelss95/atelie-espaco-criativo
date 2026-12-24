import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const CARD_BORDERS_IN_PIXELS = 4;
const giftsBySlug = { chaveiro: 0, 'kit-completo': 2, 'kit-maternal': 1 };
const measuredSlugs = ['adesivo-de-vinil', 'chaveiro', 'kit-basico', 'kit-completo'];
const partsUnderPicture = { 'cartela-avulsa': 'label-notice', 'kit-basico': 'label-gift' };

for (const [slug, giftCount] of Object.entries(giftsBySlug)) {
  test(`the page of ${slug} draws every keychain that comes as a gift`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    await expect(contents).toBeVisible();
    await expect(contents.locator('[data-part="label-gifts"] img')).toHaveCount(giftCount);
  });
}

test('the kit lists its sizes under the price and its gift under the picture on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/etiquetas/kit-basico');
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const form = await boxOf(page.locator('[data-part="label-form"]'));
  const gift = page.locator('[data-part="label-gifts"]').filter({ visible: true });
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  expect(facts.x).toBeGreaterThan(picture.x + picture.width);
  expect(facts.y).toBeGreaterThan(summary.y + summary.height);
  expect(facts.y + facts.height).toBeLessThan(form.y);
  await expect(gift).toHaveCount(1);
  const giftBox = await boxOf(gift);
  expect(giftBox.y).toBeGreaterThanOrEqual(picture.y + picture.height);
  expect(giftBox.x + giftBox.width).toBeLessThanOrEqual(picture.x + picture.width);
});

test('the squares of the page run behind the text under the picture on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const [slug, part] of Object.entries(partsUnderPicture)) {
    await page.goto(`/etiquetas/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    await expect(contents).toHaveCSS('background-image', 'none');
    await expect(contents).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    const text = contents.locator(`[data-part="${part}"]`);
    await expect(text).toBeVisible();
    await expect(text).toHaveCSS('background-image', 'none');
    await expect(text).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }
});

for (const slug of ['cartela-avulsa', 'chaveiro', 'kit-basico']) {
  test(`the name and the price of ${slug} share the card of its picture on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto(`/etiquetas/${slug}`);
    const contents = await boxOf(page.locator('[data-part="label-contents"]'));
    const form = await boxOf(page.locator('[data-part="label-form"]'));
    const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
    const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
    expect(contents.y).toBeCloseTo(summary.y + summary.height, 0);
    expect(contents.width).toBeCloseTo(summary.width, 0);
    expect(contents.width - picture.width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
    expect(form.y).toBeGreaterThan(picture.y + picture.height);
  });
}

test('the contents and the order of a kit share a card after the picture on a phone', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/etiquetas/kit-basico');
  const contents = await boxOf(page.locator('[data-part="label-contents"]'));
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const form = await boxOf(page.locator('[data-part="label-form"]'));
  expect(facts.y).toBeGreaterThan(contents.y + contents.height);
  expect(form.y).toBeCloseTo(facts.y + facts.height, 0);
});

for (const viewport of [narrowPhoneViewport, smallPhoneViewport, phoneViewport]) {
  test(`a measure never leaves its unit on another line at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of measuredSlugs) {
      await page.goto(`/etiquetas/${slug}`);
      const detail = page.locator('[data-part="label-detail"]');
      expect(await detail.evaluate(measureLines), slug).toEqual([1]);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    }
  });
}

for (const viewport of [desktopViewport, largePhoneViewport, narrowPhoneViewport]) {
  test(`the size of the gift has its own line at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/etiquetas/kit-completo');
    const gift = page.locator('[data-part="label-gift"]');
    const title = await boxOf(gift.locator('[data-part="item-title"]'));
    const size = await boxOf(gift.locator('[data-part="item-size"]'));
    expect(size.x).toBe(title.x);
    expect(size.y + size.height / 2).toBeGreaterThan(title.y + title.height);
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the lines run from edge to edge of their cards at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/etiquetas/cartela-avulsa');
    const form = await boxOf(page.locator('[data-part="label-form"]'));
    const dividers = page.locator('[data-part="divider"]').filter({ visible: true });
    await expect(dividers).not.toHaveCount(0);
    for (const divider of await dividers.all()) {
      const line = await boxOf(divider);
      expect(line.x).toBeCloseTo(form.x, 0);
      expect(line.width).toBeCloseTo(form.width, 0);
    }
    for (const face of await page.locator('[data-part="choice-face"]').all()) {
      const card = await boxOf(face);
      const use = await boxOf(face.locator('[data-part="choice-use"]'));
      expect(card.width - use.width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
    }
  });
}

for (const slug of ['cartela-avulsa-mista', 'kit-basico']) {
  test(`the page of ${slug} names its amounts like the choices`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const facts = page.locator('[data-part="school-label-facts"]');
    await expect(facts.getByText('Conteúdo', { exact: true })).toBeVisible();
    await expect(facts.getByRole('button', { name: copy.text.labelSizesLink })).toBeVisible();
  });
}

function measureLines(detail: Element): number[] {
  const walker = document.createTreeWalker(detail, NodeFilter.SHOW_TEXT);
  const lineCounts = new Set<number>();
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    const measure = /\d+x\d+\s+cm/u.exec(node.textContent ?? '');
    const range = document.createRange();
    if (measure != null) {
      const { 0: text, index } = measure;
      range.setStart(node, index);
      range.setEnd(node, index + text.length);
    }
    const { width } = range.getBoundingClientRect();
    if (width > 0) {
      lineCounts.add(new Set([...range.getClientRects()].map(({ top }) => top)).size);
    }
  }
  return [...lineCounts];
}
