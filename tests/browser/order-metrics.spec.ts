import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Payload } from '#source/api-payload';
import type { MetricsVisit } from '#tests/browser/helpers/metrics-visit';
import { RecordedEvent } from '#scripts/visit-recorder';
import { copy } from '#source/copy';
import { dragAcross } from '#tests/browser/helpers/finger';
import {
  choicesOf,
  expectPhoto,
  openPhoto,
  pageGallery,
} from '#tests/browser/helpers/label-gallery';
import { METRICS_ADDRESS } from '#tests/browser/helpers/metrics-site';
import {
  openRecorded,
  recordedEvents,
  recorderText,
  visitorOptions,
  watchMetrics,
} from '#tests/browser/helpers/metrics-visit';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Zuleica Teste';
const CHILD_NOTES = 'gosta de abacaxi';
const CHILD_THEME = 'ornitorrinco';
const END_SHARE = 0.8;
const HALF = 0.5;
const KIT_PATH = '/catalogo/kit-basico';
const KIT_SLUG = 'kit-basico';
const NEAR_END_SHARE = 0.75;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const SHEET_SLUG = 'cartela-avulsa';
const START_SHARE = 0.2;
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const STICKER_SLUG = 'adesivo-de-vinil';

test.use({ ...visitorOptions, baseURL: METRICS_ADDRESS });

test('a click on WhatsApp tells the material, the size, the extra, and the total', async ({
  page,
}) => {
  const visit = await openRecorded(page, SHEET_PATH);
  await chooseOption(page, 'label-material', 'vinyl');
  await chooseOption(page, 'label-size', 'M');
  await page.getByRole('checkbox', { name: copy.text.studentAdd }).check();
  await expectOrder(page, visit, {
    hasStudent: true,
    label: SHEET_SLUG,
    location: 'label-order-link',
    material: 'vinyl',
    size: 'M',
    totalInReais: 48,
  });
});

test('a click on WhatsApp tells the amount of stickers', async ({ page }) => {
  const visit = await openRecorded(page, STICKER_PATH);
  await chooseOption(page, 'label-quantity', '5');
  await expectOrder(page, visit, {
    hasStudent: false,
    label: STICKER_SLUG,
    location: 'label-order-link',
    material: 'vinyl',
    quantity: '5',
    totalInReais: 14,
  });
});

test('an order starts once, whatever changes in it', async ({ page }) => {
  const visit = await openRecorded(page, SHEET_PATH);
  await page.locator('[name="person-name"]').pressSequentially(CHILD_NAME);
  await page.locator('[name="person-notes"]').fill(CHILD_NOTES);
  await chooseOption(page, 'label-material', 'vinyl');
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.ORDER_STARTED)).toStrictEqual([{ label: SHEET_SLUG }]);
});

test('an order without a change reaches WhatsApp without a start', async ({ page }) => {
  const visit = await openRecorded(page, KIT_PATH);
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.ORDER_STARTED)).toStrictEqual([]);
});

test('an order from before the answer starts at the next change', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await page.locator('[name="person-name"]').fill(CHILD_NAME);
  await page.getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  expect(recordedEvents(visit, RecordedEvent.ORDER_STARTED)).toStrictEqual([]);
  await page.locator('[name="label-theme"]').fill(CHILD_THEME);
  await expect
    .poll(() => recordedEvents(visit, RecordedEvent.ORDER_STARTED))
    .toStrictEqual([{ label: KIT_SLUG }]);
});

test('the photos passed and the larger photo count once', async ({ page }) => {
  const visit = await openRecorded(page, KIT_PATH);
  await choicesOf(pageGallery(page)).nth(1).click();
  await expectPhoto(pageGallery(page), 'mesa');
  for (const view of ['pequenas', 'medias']) {
    const gallery = await openPhoto(page);
    await page.keyboard.press('ArrowRight');
    await expectPhoto(gallery, view);
    await page.keyboard.press('Escape');
    await expect(gallery).toBeHidden();
  }
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.PHOTOS_PASSED)).toStrictEqual([{ label: KIT_SLUG }]);
  expect(recordedEvents(visit, RecordedEvent.PHOTO_ENLARGED)).toStrictEqual([{ label: KIT_SLUG }]);
});

test('a finger passes the photos @touch', async ({ page }) => {
  const visit = await openRecorded(page, KIT_PATH);
  const gallery = pageGallery(page);
  const frame = gallery.locator('[data-part="gallery-frame"]');
  await dragAcross(frame, [END_SHARE, HALF, NEAR_END_SHARE]);
  await expectPhoto(gallery, '');
  expect(recordedEvents(visit, RecordedEvent.PHOTOS_PASSED)).toStrictEqual([]);
  await dragAcross(frame, [END_SHARE, START_SHARE]);
  await expect
    .poll(() => recordedEvents(visit, RecordedEvent.PHOTOS_PASSED))
    .toStrictEqual([{ label: KIT_SLUG }]);
});

test('a photo that the page brings by itself does not count @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  const visit = await openRecorded(page, SHEET_PATH);
  await page.locator('[name="person-name"]').fill(CHILD_NAME);
  await expectPhoto(pageGallery(page), 'pequenas');
  await chooseOption(page, 'label-size', 'G');
  await expectPhoto(pageGallery(page), 'grandes');
  await choicesOf(pageGallery(page)).last().click();
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.PHOTOS_PASSED)).toStrictEqual([]);
  expect(recordedEvents(visit, RecordedEvent.PHOTO_ENLARGED)).toStrictEqual([]);
});

test('a larger photo that opens from its address does not count', async ({ page }) => {
  const visit = await openRecorded(page, `${KIT_PATH}?foto`);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.PHOTO_ENLARGED)).toStrictEqual([]);
});

async function callWhatsApp(page: Page, visit: MetricsVisit): Promise<void> {
  await page.locator('[data-part="label-order-link"]').click();
  await expect.poll(() => recordedEvents(visit, RecordedEvent.WHATSAPP_CLICKED)).toHaveLength(1);
}

async function chooseOption(page: Page, name: string, choice: string): Promise<void> {
  await page.locator(`[name="${name}"][data-choice="${choice}"]`).check();
}

async function expectOrder(page: Page, visit: MetricsVisit, order: Payload): Promise<void> {
  await callWhatsApp(page, visit);
  expect(recordedEvents(visit, RecordedEvent.WHATSAPP_CLICKED)).toStrictEqual([order]);
}
