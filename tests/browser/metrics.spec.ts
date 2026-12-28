import type { BrowserContext, Locator, Page, ViewportSize } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import type { MetricsVisit } from '#tests/browser/helpers/metrics-visit';
import { RecordedEvent } from '#scripts/visit-recorder';
import { COOKIE_CHOICE_STORAGE_KEY, CookieChoice } from '#source/cookie-choice';
import { copy, labelPhotoCount } from '#source/copy';
import { PRIVACY_PATH } from '#source/privacy-path';
import { boxOf, expectInsideScreen } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  expectPhoto,
  kitViews,
  openPhoto,
  pageGallery,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';
import { METRICS_ADDRESS } from '#tests/browser/helpers/metrics-site';
import {
  openRecorded,
  recordedEvents,
  recorderText,
  visitorOptions,
  watchMetrics,
} from '#tests/browser/helpers/metrics-visit';
import { settlePage } from '#tests/browser/helpers/motion';
import { movedParts, watchMoves } from '#tests/browser/helpers/moves';
import { HOME_BAR_IN_PIXELS, keepEdgesFree } from '#tests/browser/helpers/screen-edges';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { ThemeName } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  largePhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Zuleica Teste';
const CHILD_NOTES = 'gosta de abacaxi';
const CHILD_SCHOOL = 'Colégio Jabuticabeira';
const CHILD_THEME = 'ornitorrinco';
const EDGE_IN_PIXELS = 1;
const HIDDEN_NAME_PATTERN = /textContent[\\":]+\*{7}/u;
const KIT_PATH = '/catalogo/kit-basico';
const KIT_SLUG = 'kit-basico';
const OPENED_PAGE_COUNT = 2;
const RECORDING_TIMEOUT_IN_MILLISECONDS = 20_000;
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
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

test('the notice stands on the order bar of a phone @no-tablet', async ({ page }) => {
  const { bar, notice } = await openKitOnPhone(page);
  const barBox = await boxOf(bar);
  expect(await endOf(notice)).toBe(barBox.y);
  await bar.click();
});

test('the notice opens with the page on the order bar of a phone @no-tablet', async ({ page }) => {
  await watchMoves(page);
  await openKitOnPhone(page);
  expect(await movedParts(page)).not.toContain('cookie-banner');
});

test('the notice follows the order bar above the home bar of an iPhone @no-tablet', async ({
  page,
}) => {
  await keepEdgesFree(page, { bottom: 20 });
  const { bar, notice } = await openKitOnPhone(page);
  const { height } = await boxOf(notice);
  await keepEdgesFree(page, { bottom: HOME_BAR_IN_PIXELS });
  await expect
    .poll(async () => {
      const barBox = await boxOf(bar);
      return Math.abs((await endOf(notice)) - barBox.y);
    })
    .toBeLessThanOrEqual(EDGE_IN_PIXELS);
  const { height: heightOnBar } = await boxOf(notice);
  expect(heightOnBar).toBe(height);
});

test('the notice goes back to the foot when the order bar leaves @no-tablet', async ({ page }) => {
  const { bar, notice } = await openKitOnPhone(page);
  await scrollToEnd(page);
  await expect(bar).toBeHidden();
  await expect.poll(() => endOf(notice)).toBe(phoneViewport.height);
});

test('the notice goes back to the foot on a page without the order bar @no-tablet', async ({
  page,
}) => {
  const { notice } = await openKitOnPhone(page);
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  await expect.poll(() => endOf(notice)).toBe(phoneViewport.height);
});

test('the open menu stays above the notice on a phone on its side @no-tablet', async ({ page }) => {
  await openKitOnPhone(page, sidewaysPhoneViewport);
  await page.locator('[data-part="menu-toggle"]').click();
  await page
    .locator('[data-part="site-navigation"]')
    .getByRole('link', { name: copy.text.faqNavigationLabel })
    .click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
});

test('a refusal keeps the recorder off on the next pages', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  expect(visit.hosts.filter((host) => recorderHosts.has(host))).toStrictEqual([]);
});

test('a page opened from a link counts once more', async ({ page }) => {
  const visit = await openRecorded(page, KIT_PATH);
  await expectHomeCountedNext(page, visit);
});

test('a dialog with its own address is not another page', async ({ page }) => {
  const visit = await openRecorded(page, KIT_PATH);
  await openPhoto(page);
  await expect(page).toHaveURL(`${KIT_PATH}?foto`);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(KIT_PATH);
  await expectHomeCountedNext(page, visit);
});

test('nothing records the visit before the visitor accepts', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await page.locator('[data-part="label-order-link"]').press('Enter');
  expect(visit.hosts.filter((host) => recorderHosts.has(host))).toStrictEqual([]);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  expect(recorderText(visit)).not.toContain('whatsapp_clicked');
});

test('the names on the photos stay out of the recording', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(KIT_PATH);
  await page.locator('[name="person-name"]').fill(CHILD_NAME);
  await page.locator('[name="label-theme"]').fill(CHILD_THEME);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  const gallery = await openPhoto(page);
  await choicesOf(gallery).last().click();
  await expectPhoto(gallery, 'grandes');
  await expect(shownSlide(gallery)).toContainText('Zuleica');
  await expect(gallery).toContainText(CHILD_THEME);
  await page.keyboard.press('Escape');
  await expectPhoto(pageGallery(page), 'grandes');
  await expect
    .poll(() => recorderTextAfterTyping(page, visit), {
      timeout: RECORDING_TIMEOUT_IN_MILLISECONDS,
    })
    .toContain(labelPhotoCount(kitViews.length - 1, kitViews.length));
  const sent = recorderText(visit);
  expect(sent).toContain(copy.text.labelUsesLargePicture);
  expect(sent).not.toContain('Zuleica');
  expect(sent).not.toContain(CHILD_THEME);
});

test('the names on the stickers stay out of the recording @no-tablet', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.setViewportSize(desktopViewport);
  await page.goto(STICKER_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  await page.locator('[name="person-name"]').fill(CHILD_NAME);
  await expect(page.locator('[data-part="sticker-pile"]').first()).toContainText('Zuleica');
  await expect
    .poll(() => recorderTextAfterTyping(page, visit), {
      timeout: RECORDING_TIMEOUT_IN_MILLISECONDS,
    })
    .toMatch(HIDDEN_NAME_PATTERN);
  expect(recorderText(visit)).not.toContain('Zuleica');
});

test('the details of the child reach no metric', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(KIT_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  await page.locator('[name="person-name"]').pressSequentially(CHILD_NAME);
  await page.locator('[name="label-theme"]').fill(CHILD_THEME);
  await page.locator('[name="person-notes"]').fill(CHILD_NOTES);
  await page.locator('[name="person-school"]').fill(CHILD_SCHOOL);
  const order = page.locator('[data-part="label-order-link"]');
  await expect(order).toHaveAttribute('href', /Zuleica.*Jabuticabeira/u);
  await order.click();
  await expect.poll(() => recorderText(visit)).toContain('whatsapp_clicked');
  await expect
    .poll(() => recorderTextAfterTyping(page, visit), {
      timeout: RECORDING_TIMEOUT_IN_MILLISECONDS,
    })
    .toContain('$snapshot');
  await expect
    .poll(() => recorderTextAfterTyping(page, visit), {
      timeout: RECORDING_TIMEOUT_IN_MILLISECONDS,
    })
    .toContain('$autocapture');
  const sent = recorderText(visit);
  expect(recordedEvents(visit, RecordedEvent.ORDER_STARTED)).toStrictEqual([{ label: KIT_SLUG }]);
  expect(recordedEvents(visit, RecordedEvent.WHATSAPP_CLICKED)).toStrictEqual([
    {
      hasStudent: false,
      label: KIT_SLUG,
      location: 'label-order-link',
      material: 'paper',
      totalInReais: 32.9,
    },
  ]);
  for (const detail of ['Zuleica', CHILD_THEME, 'Jabuticabeira', 'abacaxi']) {
    expect(sent).not.toContain(detail);
  }
});

test('every event and every recording carries the address of the site', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(KIT_PATH);
  await page.locator('[data-part="label-order-link"]').click();
  await expect.poll(() => recorderText(visit)).toContain('whatsapp_clicked');
  await expect
    .poll(() => recorderTextAfterTyping(page, visit), {
      timeout: RECORDING_TIMEOUT_IN_MILLISECONDS,
    })
    .toContain(`"$snapshot_data":[{"type":4,"data":{"href":"${METRICS_ADDRESS}${KIT_PATH}"`);
  const sent = recorderText(visit);
  const eventCount = countOf(sent, '"event":"') - countOf(sent, '"event":"$snapshot"');
  expect(countOf(sent, `"$host":"${new URL(METRICS_ADDRESS).host}"`)).toBe(eventCount);
});

test('the answer in another tab stops the recording and starts it again', async ({
  context,
  page,
}) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(PRIVACY_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  await answerInNewTab(context, CookieChoice.REFUSED);
  await expectHeardAnswer(page, CookieChoice.REFUSED);
  const link = page.getByRole('main').getByRole('link', { name: copy.text.whatsappWord });
  await link.click();
  expect(recorderText(visit)).not.toContain('whatsapp_clicked');
  await answerInNewTab(context, CookieChoice.ACCEPTED);
  await expectHeardAnswer(page, CookieChoice.ACCEPTED);
  await link.click();
  await expect
    .poll(() => recordedEvents(visit, RecordedEvent.WHATSAPP_CLICKED))
    .toStrictEqual([{ location: 'privacy-policy' }]);
});

test('the notice leads to the privacy policy', async ({ page }) => {
  await watchMetrics(page);
  await page.goto('/');
  await noticeOf(page).getByRole('link', { name: copy.text.cookiePrivacyLinkLabel }).click();
  await expect(page.getByRole('heading', { level: 1, name: copy.text.privacyTitle })).toBeVisible();
  await expect(page.locator('[data-part="cookie-preview"]')).toHaveCount(0);
});

test('the privacy policy takes the third line of the footer on a phone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  const { delivery, legal, link } = await footerLines(page);
  expect(link.y).toBeGreaterThanOrEqual(delivery.y + delivery.height);
  expect(legal.y).toBeGreaterThanOrEqual(link.y + link.height);
});

for (const size of [largePhoneViewport, desktopViewport]) {
  test(`the privacy policy sits above the copyright at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    const { delivery, legal, link, tagline } = await footerLines(page);
    expect(link.x).toBeGreaterThan(tagline.x + tagline.width);
    expect(legal.x).toBeGreaterThan(delivery.x + delivery.width);
    expect(legal.y).toBeGreaterThanOrEqual(link.y + link.height);
    expect(legal.x + legal.width).toBeCloseTo(link.x + link.width);
  });
}

test('the footer names the privacy policy in full to a screen reader', async ({ page }) => {
  await watchMetrics(page, CookieChoice.REFUSED);
  await page.goto('/');
  const link = page.locator(`[data-part="footer"] a[href="${PRIVACY_PATH}"]`);
  await expect(link).toHaveAccessibleName(copy.text.privacyTitle);
  await expect(link).toHaveText(copy.text.privacyLinkLabel);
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
      expect(violations, path).toStrictEqual([]);
    }
  });
}

async function answerInNewTab(context: BrowserContext, choice: CookieChoice): Promise<void> {
  const tab = await context.newPage();
  await tab.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
  await tab.goto('/apple-touch-icon.png');
}

function countOf(text: string, part: string): number {
  return text.split(part).length - 1;
}

async function endOf(locator: Locator): Promise<number> {
  const box = await boxOf(locator);
  return box.y + box.height;
}

async function expectHeardAnswer(page: Page, choice: CookieChoice): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-heard-answer', choice);
}

async function expectHomeCountedNext(page: Page, visit: MetricsVisit): Promise<void> {
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  await expect.poll(() => recordedEvents(visit, '$pageview').length).toBe(OPENED_PAGE_COUNT);
}

async function footerLines(page: Page): Promise<FooterLines> {
  await watchMetrics(page, CookieChoice.REFUSED);
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  return {
    delivery: await boxOf(footer.locator('[data-part="footer-delivery"]')),
    legal: await boxOf(footer.locator('[data-part="footer-legal"]')),
    link: await boxOf(footer.getByRole('link', { name: copy.text.privacyTitle })),
    tagline: await boxOf(footer.locator('[data-part="footer-tagline"]')),
  };
}

function noticeOf(page: Page): Locator {
  return page.getByRole('region', { name: copy.text.cookieBannerTitle });
}

async function openKitOnPhone(
  page: Page,
  viewport: ViewportSize = phoneViewport,
): Promise<KitOnPhone> {
  await page.setViewportSize(viewport);
  await watchMetrics(page);
  await page.goto(KIT_PATH);
  const bar = page.locator('[data-part="order-bar"]');
  await expect(bar).toBeInViewport({ ratio: 1 });
  await settlePage(page);
  return { bar, notice: noticeOf(page) };
}

async function recorderTextAfterTyping(page: Page, visit: MetricsVisit): Promise<string> {
  const field = page.locator('[name="person-name"]');
  await field.click();
  await field.press('a');
  return recorderText(visit);
}

type FooterLines = { delivery: Box; legal: Box; link: Box; tagline: Box };

type KitOnPhone = { bar: Locator; notice: Locator };
