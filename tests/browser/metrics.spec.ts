import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CookieChoice } from '#source/cookie-choice';
import { copy } from '#source/copy';
import { sampleMetrics } from '#source/metrics';
import { PRIVACY_PATH } from '#source/privacy-topics';
import { expectInsideScreen } from '#tests/browser/helpers/boxes';
import { METRICS_ADDRESS } from '#tests/browser/helpers/metrics-site';
import {
  pixelEvents,
  recorderText,
  visitorOptions,
  watchMetrics,
} from '#tests/browser/helpers/metrics-visit';
import { settlePage } from '#tests/browser/helpers/motion';
import { ThemeName } from '#tests/browser/helpers/themes';

const CHILD_NAME = 'Zuleica Teste';
const CHILD_NOTES = 'gosta de abacaxi';
const CHILD_THEME = 'ornitorrinco';
const KIT_PATH = '/etiquetas/kit-basico';
const KIT_SLUG = 'kit-basico';
const OPENED_PAGE_COUNT = 2;
const PIXEL_HOST = 'connect.facebook.net';
const RECORDING_TIMEOUT_IN_MILLISECONDS = 20_000;
const recorderHosts = new Set(['us-assets.i.posthog.com', 'us.i.posthog.com']);

test.use({ ...visitorOptions, baseURL: METRICS_ADDRESS });

test('the notice asks once and remembers the answer', async ({ page }) => {
  await watchMetrics(page);
  await page.goto('/');
  const notice = noticeOf(page);
  await expect(notice).toBeVisible();
  await settlePage(page);
  await expectInsideScreen(notice);
  await notice.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(notice).toBeHidden();
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await expect(notice).toBeHidden();
});

test('the ads hear about the pages until the visitor refuses', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await expect
    .poll(() => pixelEvents(visit, 'ViewContent'))
    .toEqual([expect.objectContaining({ content_ids: [KIT_SLUG], currency: 'BRL' })]);
  expect(pixelEvents(visit, 'PageView')).toHaveLength(1);
  const [firstCall] = visit.pixelCalls;
  expect(firstCall).toEqual(['set', 'autoConfig', 'false', sampleMetrics.adPixelIdentifier]);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect.poll(() => visit.pixelCalls.at(-1)).toEqual(['consent', 'revoke']);
  const callCount = visit.pixelCalls.length;
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  expect(visit.pixelCalls).toHaveLength(callCount);
  const { length } = visit.hosts.filter((host) => host === PIXEL_HOST);
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  expect(visit.hosts.filter((host) => host === PIXEL_HOST)).toHaveLength(length);
});

test('a page opened from a link counts once more', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(KIT_PATH);
  await expect.poll(() => pixelEvents(visit, 'PageView')).toHaveLength(1);
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  await expect.poll(() => pixelEvents(visit, 'PageView')).toHaveLength(OPENED_PAGE_COUNT);
  expect(pixelEvents(visit, 'ViewContent')).toHaveLength(1);
});

test('nothing records the visit before the visitor accepts', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await page.locator('[data-part="label-order-link"]').click();
  await expect.poll(() => pixelEvents(visit, 'Contact')).toHaveLength(1);
  expect(visit.hosts.filter((host) => recorderHosts.has(host))).toEqual([]);
});

test('the details of the child reach no metric', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(KIT_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  await page.locator('[name="person-name"]').pressSequentially(CHILD_NAME);
  await page.locator('[name="label-theme"]').fill(CHILD_THEME);
  await page.locator('[name="person-notes"]').fill(CHILD_NOTES);
  const order = page.locator('[data-part="label-order-link"]');
  await expect(order).toHaveAttribute('href', /Zuleica/u);
  await order.click();
  await expect.poll(() => recorderText(visit)).toContain('whatsapp_clicked');
  await expect
    .poll(() => recorderText(visit), { timeout: RECORDING_TIMEOUT_IN_MILLISECONDS })
    .toContain('$snapshot');
  await expect
    .poll(() => recorderText(visit), { timeout: RECORDING_TIMEOUT_IN_MILLISECONDS })
    .toContain('$autocapture');
  await expect
    .poll(() => pixelEvents(visit, 'Contact'))
    .toEqual([expect.objectContaining({ content_ids: [KIT_SLUG], location: 'label-order-link' })]);
  const sent = `${recorderText(visit)}${JSON.stringify(visit.pixelCalls)}`;
  for (const detail of ['Zuleica', CHILD_THEME, 'abacaxi']) {
    expect(sent).not.toContain(detail);
  }
});

test('the visitor changes the answer on the privacy page', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(PRIVACY_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  await page.getByRole('button', { name: copy.text.cookieReviewLabel }).click();
  const refuse = noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel });
  await expect(refuse).toBeFocused();
  await refuse.click();
  await expect.poll(() => visit.pixelCalls.at(-1)).toEqual(['consent', 'revoke']);
  await page.getByRole('main').getByRole('link', { name: copy.text.whatsappWord }).click();
  expect(recorderText(visit)).not.toContain('whatsapp_clicked');
  await page.getByRole('button', { name: copy.text.cookieReviewLabel }).click();
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await page.getByRole('main').getByRole('link', { name: copy.text.whatsappWord }).click();
  await expect.poll(() => recorderText(visit)).toContain('whatsapp_clicked');
});

for (const theme of Object.values(ThemeName)) {
  test(`axe reports no violations on the notice in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await watchMetrics(page);
    for (const path of ['/', PRIVACY_PATH]) {
      await page.goto(path);
      await expect(noticeOf(page)).toBeVisible();
      await settlePage(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, path).toEqual([]);
    }
  });
}

function noticeOf(page: Page): Locator {
  return page.getByRole('region', { name: copy.text.cookieNoticeTitle });
}
