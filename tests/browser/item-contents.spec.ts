import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxesOf, boxOf, centerOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle, withoutMotion } from '#tests/browser/helpers/motion';
import { tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CARD_BORDERS_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 2;
const LINE_IN_PIXELS = 1;
const PAIR = 2;
const WIDEST_GIFT_GAP_IN_PIXELS = 48;
const cardParts = ['item-page-contents', 'item-form', 'item-page-order', 'item-summary'];
const giftsBySlug = { chaveiro: 0, 'kit-completo': 2, 'kit-maternal': 1 };
const kitSlugs = ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo'];
const measuredSlugs = ['adesivo-de-vinil', 'chaveiro', 'kit-basico', 'kit-completo'];
const sheetSlugs = ['cartela-avulsa', 'cartela-avulsa-mista'];
const itemSlugs = [kitSlugs, sheetSlugs, ['adesivo-de-vinil', 'chaveiro']].flat();

test.use(withoutMotion);

for (const [slug, giftCount] of Object.entries(giftsBySlug)) {
  test(`the page of ${slug} draws every keychain that comes as a gift`, async ({ page }) => {
    await page.goto(`/catalogo/${slug}`);
    await expect(page.locator('[data-part="item-page-contents"]')).toBeVisible();
    const gifts = page.locator('[data-part="included-keychains"]').filter({ visible: true });
    await expect(gifts.locator('img').filter({ visible: true })).toHaveCount(giftCount);
  });
}

for (const slug of kitSlugs) {
  test(`${slug} lists its fields beside the picture, and then its sizes, its gift, and the extra on a wide screen @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    const extra = await boxOf(page.locator('[data-part="student-checkbox"]'));
    const facts = await boxOf(page.locator('[data-part="included-sizes"]'));
    const gift = await boxOf(page.locator('[data-part="item-gift"]').filter({ visible: true }));
    const name = await boxOf(page.locator('[name="person-name"]'));
    const picture = await boxOf(page.locator('[data-part="item-picture"]').first());
    const total = await boxOf(page.locator('[data-part="order-total"]'));
    expect(name.x).toBeGreaterThanOrEqual(picture.x + picture.width);
    expect(facts.x).toBeGreaterThan(name.x + name.width);
    expect(gift.y).toBeGreaterThanOrEqual(facts.y + facts.height);
    expect(extra.y).toBeGreaterThanOrEqual(gift.y + gift.height);
    expect(total.y).toBeGreaterThanOrEqual(extra.y + extra.height);
    expect(total.x).toBeLessThan(name.x);
    expect(total.x + total.width).toBeCloseTo(extra.x + extra.width, 0);
  });
}

test('the choices of an item stand after the fields on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of [...sheetSlugs, 'adesivo-de-vinil']) {
    await page.goto(`/catalogo/${slug}`);
    const name = await boxOf(page.locator('[name="person-name"]'));
    const cards = await boxesOf(page.locator('[data-part="option-content"]'));
    for (const card of cards) {
      expect(card.x, slug).toBeGreaterThan(name.x + name.width);
    }
  }
});

test('Tab goes through the parts of an order in the order they stand on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/catalogo/cartela-avulsa');
  await page.locator('[name="person-name"]').focus();
  const nextParts = [
    page.locator('[name="person-school"]'),
    page.locator('[name="person-class"]'),
    page.locator('[name="label-theme"]'),
    page.locator('[name="person-notes"]'),
    page.getByRole('main').getByRole('radio', { checked: true }).first(),
    page.getByRole('main').getByRole('radio', { checked: true }).last(),
    page.locator('[name="label-student"]'),
    page.locator('[data-part="label-order-link"]'),
  ];
  for (const part of nextParts) {
    await page.keyboard.press('Tab');
    await expect(part).toBeFocused();
  }
});

for (const { expectWhole, viewport } of [
  { expectWhole: expectStacked, viewport: phoneViewport },
  { expectWhole: expectStacked, viewport: tabletViewport },
  { expectWhole: expectSideBySide, viewport: laptopViewport },
  { expectWhole: expectBelowName, viewport: desktopViewport },
]) {
  test(`the picture and the order of an item share one card at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of itemSlugs) {
      await page.goto(`/catalogo/${slug}`);
      const card = page.locator('[data-part="item-page-card"]');
      const surface = await tokenColor(page, '--color-surface');
      await expect(card, slug).toHaveCSS('background-color', surface);
      for (const name of cardParts) {
        const part = card.locator(`[data-part="${name}"]`);
        await expect(part, slug).toHaveCSS('background-color', TRANSPARENT);
        await expect(part, slug).toHaveCSS('border-radius', '0px');
      }
      await expectWhole(page, slug);
    }
  });
}

test('the two sides of the card of an item stay together under the mouse @mouse', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/catalogo/cartela-avulsa');
  const contents = page.locator('[data-part="item-page-contents"]');
  await contents.hover();
  await settle(contents);
  const end = await boxOf(page.locator('[data-part="item-form"]'));
  const start = await boxOf(contents);
  expect(end.y).toBeCloseTo(start.y, 0);
});

test('the pages of the two sheets are equally tall on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  const heights: number[] = [];
  for (const slug of sheetSlugs) {
    await page.goto(`/catalogo/${slug}`);
    const { height } = await boxOf(page.locator('[data-part="item-page-contents"]'));
    heights.push(height);
  }
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

test('the keychain of a kit fills the room between the lines around it on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of kitSlugs) {
    await page.goto(`/catalogo/${slug}`);
    const gift = page.locator('[data-part="item-gift"]').filter({ visible: true });
    const card = await boxOf(gift);
    const keychains = await boxOf(gift.locator('[data-part="included-keychains"]'));
    const above = keychains.y - card.y;
    const below = card.y + card.height - keychains.y - keychains.height;
    expect(Math.min(above, below), slug).toBeGreaterThan(0);
    expect(Math.max(above, below), slug).toBeLessThanOrEqual(WIDEST_GIFT_GAP_IN_PIXELS);
  }
});

test('the gift of a kit stays inside the card of its picture on a small laptop @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(laptopViewport);
  for (const slug of kitSlugs) {
    const { above, below, beside } = await giftGaps(page, slug);
    expect(Math.min(above, below, beside), slug).toBeGreaterThan(0);
  }
});

for (const slug of ['cartela-avulsa', 'chaveiro', 'kit-basico']) {
  test(`the picture of ${slug} runs from side to side of its card on a phone @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto(`/catalogo/${slug}`);
    const card = await boxOf(page.locator('[data-part="item-page-card"]'));
    const picture = await boxOf(page.locator('[data-part="item-picture"]').first());
    expect(card.width - picture.width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
  });
}

test('the contents of a kit open its order after the picture on a phone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/catalogo/kit-basico');
  const form = page.locator('[data-part="item-form"]');
  const facts = await boxOf(form.locator('[data-part="included-sizes"]'));
  const order = await boxOf(form);
  expect(facts.y - order.y).toBeLessThanOrEqual(LINE_IN_PIXELS);
  expect(facts.width).toBeCloseTo(order.width, 0);
});

for (const viewport of [phoneViewport, tabletViewport]) {
  test(`the texts of a kit start on one column of its card at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/kit-completo');
    const card = page.locator('[data-part="item-page-card"]');
    const contents = await boxOf(card.locator('[data-part="option-heading"]'));
    const gift = await boxOf(card.locator('[data-part="item-title"]').filter({ visible: true }));
    const name = await boxOf(card.locator('[data-part="item-summary-title"]'));
    expect([contents.x, gift.x]).toStrictEqual([name.x, name.x]);
  });
}

for (const viewport of [narrowPhoneViewport, smallPhoneViewport, phoneViewport]) {
  test(`a measure never leaves its unit on another line at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of measuredSlugs) {
      await page.goto(`/catalogo/${slug}`);
      const detail = page.locator('[data-part="item-page"]');
      expect(await detail.evaluate(measureLines), slug).toStrictEqual([1]);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    }
  });
}

for (const viewport of [desktopViewport, largePhoneViewport, narrowPhoneViewport]) {
  test(`the size of the gift has its own line at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/kit-completo');
    const gift = page.locator('[data-part="item-gift"]').filter({ visible: true });
    const title = await boxOf(gift.locator('[data-part="item-title"]'));
    const size = await boxOf(gift.locator('[data-part="item-size"]'));
    expect(size.x).toBe(title.x);
    expect(size.y).toBeGreaterThan(title.y);
  });
}

for (const { slug, viewport } of [
  { slug: 'adesivo-de-vinil', viewport: laptopViewport },
  { slug: 'cartela-avulsa', viewport: phoneViewport },
]) {
  test(`the lines of ${slug} run from edge to edge at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(`/catalogo/${slug}`);
    const form = await boxOf(page.locator('[data-part="item-form"]'));
    const dividers = page.locator('[data-part="divider"]').filter({ visible: true });
    await expect(dividers).not.toHaveCount(0);
    for (const divider of await dividers.all()) {
      const line = await boxOf(divider);
      expect(line.x).toBeCloseTo(form.x, 0);
      expect(line.width).toBeCloseTo(form.width, 0);
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the line of a choice runs from edge to edge of its card at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/cartela-avulsa');
    const faces = page.locator('[data-part="option-content"]');
    await expect(faces).not.toHaveCount(0);
    for (const face of await faces.all()) {
      const card = await boxOf(face);
      const use = await boxOf(face.locator('[data-part="option-use"]'));
      expect(card.width - use.width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
    }
  });
}

for (const slug of ['cartela-avulsa-mista', 'kit-basico']) {
  test(`the page of ${slug} names its amounts like the choices`, async ({ page }) => {
    await page.goto(`/catalogo/${slug}`);
    const facts = page.locator('[data-part="included-sizes"]');
    await expect(facts.getByText('Conteúdo', { exact: true })).toBeVisible();
  });
}

for (const viewport of [
  desktopViewport,
  laptopViewport,
  tabletViewport,
  phoneViewport,
  narrowPhoneViewport,
]) {
  test(`the thumbnails stand right below the picture and its line on every item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of itemSlugs) {
      await page.goto(`/catalogo/${slug}`);
      const picture = await boxOf(page.locator('[data-part="item-page-photos"]'));
      const contents = page.locator('[data-part="item-page-contents"]');
      const thumbnails = contents.locator('[data-part="gallery-thumbnails"]');
      const line = await boxOf(contents.locator('[data-part="gallery-hint"]'));
      const row = await boxOf(thumbnails);
      const first = await boxOf(thumbnails.getByRole('button').first());
      const last = await boxOf(thumbnails.getByRole('button').last());
      const middle = (first.x + last.x + last.width) / PAIR;
      expect(line.y, slug).toBeCloseTo(picture.y + picture.height, 0);
      expect(row.y, slug).toBeCloseTo(line.y + line.height, 0);
      expect(middle, slug).toBeCloseTo(centerOf(picture).left, 0);
      expect(centerOf(first).top, slug).toBeCloseTo(centerOf(row).top, 0);
      expect(await horizontalOverflow(page), slug).toBeLessThanOrEqual(0);
    }
  });
}

test('the picture of an item keeps square corners above the thumbnails on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of itemSlugs) {
    await page.goto(`/catalogo/${slug}`);
    const picture = page.locator('[data-part="item-page-photos"]');
    await expect(picture, slug).toHaveCSS('border-bottom-left-radius', '0px');
    await expect(picture, slug).toHaveCSS('border-bottom-right-radius', '0px');
  }
});

async function expectBelowName(page: Page, slug: string): Promise<void> {
  const card = await boxOf(page.locator('[data-part="item-page-card"]'));
  const end = await boxOf(page.locator('[data-part="item-form"]'));
  const start = await boxOf(page.locator('[data-part="item-page-contents"]'));
  const top = await boxOf(page.locator('[data-part="item-summary"]'));
  expect([top.x, top.y, top.width], slug).toStrictEqual([card.x, card.y, card.width]);
  expect(start.x, slug).toBeCloseTo(card.x, 0);
  expect(end.x, slug).toBeCloseTo(start.x + start.width, 0);
  expect(end.x + end.width, slug).toBeCloseTo(card.x + card.width, 0);
  for (const side of [start, end]) {
    expect(side.y, slug).toBeCloseTo(top.y + top.height, 0);
    expect(side.y + side.height, slug).toBeCloseTo(card.y + card.height, 0);
  }
}

async function expectSideBySide(page: Page, slug: string): Promise<void> {
  const card = await boxOf(page.locator('[data-part="item-page-card"]'));
  const end = await boxOf(page.locator('[data-part="item-page-order"]'));
  const start = await boxOf(page.locator('[data-part="item-page-contents"]'));
  expect([start.x, start.y, start.height], slug).toStrictEqual([card.x, card.y, card.height]);
  expect([end.y, end.height], slug).toStrictEqual([card.y, card.height]);
  expect(end.x, slug).toBeCloseTo(start.x + start.width, 0);
  expect(end.x + end.width, slug).toBeCloseTo(card.x + card.width, 0);
}

async function expectStacked(page: Page, slug: string): Promise<void> {
  const card = await boxOf(page.locator('[data-part="item-page-card"]'));
  let bottom = card.y;
  for (const name of ['item-summary', 'item-page-contents', 'item-form']) {
    const part = await boxOf(page.locator(`[data-part="${name}"]`));
    expect([part.x, part.width], slug).toStrictEqual([card.x, card.width]);
    expect(part.y, slug).toBeCloseTo(bottom, 0);
    bottom = part.y + part.height;
  }
  expect(bottom, slug).toBeCloseTo(card.y + card.height, 0);
}

async function giftGaps(page: Page, slug: string): Promise<GiftGaps> {
  await page.goto(`/catalogo/${slug}`);
  const contents = page.locator('[data-part="item-page-contents"]');
  const card = await boxOf(contents);
  const keychains = await boxOf(contents.locator('[data-part="included-keychains"]'));
  const picture = await boxOf(contents.locator('[data-part="item-picture"]').first());
  const title = await boxOf(contents.locator('[data-part="item-title"]'));
  return {
    above: Math.min(keychains.y, title.y) - picture.y - picture.height,
    below: card.y + card.height - keychains.y - keychains.height,
    beside: card.x + card.width - keychains.x - keychains.width,
  };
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

type GiftGaps = { above: number; below: number; beside: number };
