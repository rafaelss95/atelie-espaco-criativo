import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  largeDesktopViewports,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const CARD_BORDERS_IN_PIXELS = 4;
const CARD_BORDER_IN_PIXELS = 2;
const EDGE_IN_PIXELS = 2;
const LINE_IN_PIXELS = 0.5;
const SQUARE_IN_PIXELS = 44;
const WIDEST_GIFT_GAP_IN_PIXELS = 48;
const giftsBySlug = { chaveiro: 0, 'kit-completo': 2, 'kit-maternal': 1 };
const kitSlugs = ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo'];
const measuredSlugs = ['adesivo-de-vinil', 'chaveiro', 'kit-basico', 'kit-completo'];
const sheetSlugs = ['cartela-avulsa', 'cartela-avulsa-mista'];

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

test('the squares of the page run behind the notice of a sheet on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of sheetSlugs) {
    await page.goto(`/etiquetas/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    const notice = contents.locator('[data-part="label-notice"]');
    await expect(notice).toBeVisible();
    for (const part of [contents, notice]) {
      await expect(part).toHaveCSS('background-image', 'none');
      await expect(part).toHaveCSS('background-color', TRANSPARENT);
    }
  }
});

test('the squares behind a sheet start at the corner of its card on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of sheetSlugs) {
    await page.goto(`/etiquetas/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    const columns = page.locator('[data-part="label-detail"]');
    const rows = columns.locator('[data-part="label-layout"]');
    for (const lines of [columns, rows]) {
      await expect(lines).toHaveCSS('border-image-source', /^repeating-linear-gradient/u);
    }
    const card = await boxOf(contents);
    const columnsBox = await boxOf(columns);
    const rowsBox = await boxOf(rows);
    expect(columnsBox.x, slug).toBe(card.x);
    expect(rowsBox.y, slug).toBe(card.y);
  }
});

test('a sheet hides the still squares of the page on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of sheetSlugs) {
    await page.goto(`/etiquetas/${slug}`);
    await expect(page.getByRole('main'), slug).toHaveCSS(
      'background-color',
      await tokenColor(page, '--color-background'),
    );
  }
});

for (const viewport of [laptopViewport, desktopViewport, ...largeDesktopViewports]) {
  test(`no square is cut behind the notice of a sheet at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of sheetSlugs) {
      await page.goto(`/etiquetas/${slug}`);
      const cuts = await cutSquares(page.locator('[data-part="label-contents"]'));
      expect(cuts, slug).toEqual([]);
    }
  });
}

test('the pages of the two sheets are equally tall on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  const heights: number[] = [];
  for (const slug of sheetSlugs) {
    await page.goto(`/etiquetas/${slug}`);
    const { height } = await boxOf(page.locator('[data-part="label-contents"]'));
    heights.push(height);
  }
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

test('what comes under the picture shares its card on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of measuredSlugs) {
    await page.goto(`/etiquetas/${slug}`);
    await expect(page.locator('[data-part="label-contents"]'), slug).toHaveCSS(
      'background-color',
      await tokenColor(page, '--color-surface'),
    );
  }
});

test('the keychain of a kit fills the room under its picture on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of kitSlugs) {
    const { above, below } = await giftGaps(page, slug);
    expect(Math.max(above, below), slug).toBeLessThanOrEqual(WIDEST_GIFT_GAP_IN_PIXELS);
  }
});

for (const viewport of [desktopViewport, laptopViewport]) {
  test(`the gift of a kit stays inside its card at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of kitSlugs) {
      const { above, below, beside } = await giftGaps(page, slug);
      expect(Math.min(above, below, beside), slug).toBeGreaterThan(0);
    }
  });
}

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
    expect(size.y).toBeGreaterThan(title.y);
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

async function cutSquares(contents: Locator): Promise<string[]> {
  const card = await boxOf(contents);
  const notice = await boxOf(contents.locator('[data-part="label-notice"]'));
  const sides = {
    'height of the card': card.height,
    'height of the picture': notice.y - card.y,
    'width of the card': card.width,
  };
  return Object.entries(sides).flatMap(([name, side]) => {
    const squares = (side - CARD_BORDER_IN_PIXELS) / SQUARE_IN_PIXELS;
    const rest = Math.abs(squares - Math.round(squares)) * SQUARE_IN_PIXELS;
    return rest > LINE_IN_PIXELS ? [`${name}: ${String(squares)} squares`] : [];
  });
}

async function giftGaps(page: Page, slug: string): Promise<GiftGaps> {
  await page.goto(`/etiquetas/${slug}`);
  const card = await boxOf(page.locator('[data-part="label-contents"]'));
  const keychains = await boxOf(page.locator('[data-part="label-gifts"]'));
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  const title = await boxOf(page.locator('[data-part="label-gift"] [data-part="item-title"]'));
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
