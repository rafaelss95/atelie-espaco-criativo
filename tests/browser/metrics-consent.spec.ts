import type { BrowserContext, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { RECORDER_ID_STORAGE_KEY, RecordedEvent } from '#scripts/visit-recorder';
import { COOKIE_CHOICE_STORAGE_KEY, CookieChoice } from '#source/cookie-choice';
import { copy } from '#source/copy';
import { PRIVACY_PATH } from '#source/privacy-path';
import { METRICS_ADDRESS } from '#tests/browser/helpers/metrics-site';
import {
  openRecorded,
  prepareVisitor,
  recordedEvents,
  recordedIds,
  recorderText,
  visitorOptions,
  watchMetrics,
} from '#tests/browser/helpers/metrics-visit';
import { scrollToEnd } from '#tests/browser/helpers/scroll';

const KIT_PATH = '/catalogo/kit-basico';
const OPENED_PAGE_COUNT = 2;
const recorderHosts = new Set(['us-assets.i.posthog.com', 'us.i.posthog.com']);

test.use({ ...visitorOptions, baseURL: METRICS_ADDRESS });

test('a refusal keeps the recorder off on the next pages', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.locator('[data-part="back-link"]').click();
  await expect(page.locator('[data-part="start"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  expect(await storedId(page)).toBeNull();
  expect(visit.hosts.filter((host) => recorderHosts.has(host))).toStrictEqual([]);
});

test('the first page view after a reload keeps the accepted anonymous ID', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto('/');
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await expect.poll(() => recordedIds(visit, '$pageview')).toHaveLength(1);
  const id = await storedId(page);
  expect(id).toBeTruthy();
  expect(recordedIds(visit, '$pageview')).toStrictEqual([id]);
  await page.reload();
  await expect.poll(() => recordedIds(visit, '$pageview')).toStrictEqual([id, id]);
});

for (const key of [COOKIE_CHOICE_STORAGE_KEY, RECORDER_ID_STORAGE_KEY]) {
  test(`a failed write to ${key} keeps the ID in memory`, async ({ page }) => {
    const visit = await watchMetrics(page);
    await page.addInitScript((blocked) => {
      const write = Storage.prototype.setItem.bind(localStorage);
      const writeSession = Storage.prototype.setItem.bind(sessionStorage);
      Storage.prototype.setItem = function setItem(name, value): void {
        if (name === blocked) {
          throw new DOMException('Storage full', 'QuotaExceededError');
        }
        (this === localStorage ? write : writeSession)(name, value);
      };
    }, key);
    await page.goto(KIT_PATH);
    await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
    await expect.poll(() => recordedIds(visit, '$pageview')).toHaveLength(1);
    expect(await storedId(page)).toBeNull();
    if (key === COOKIE_CHOICE_STORAGE_KEY) {
      const [id] = recordedIds(visit, '$pageview');
      await page.locator('[data-part="back-link"]').click();
      await expect(page.locator('[data-part="start"]')).toBeVisible();
      await expect(noticeOf(page)).toBeHidden();
      await expect.poll(() => recordedIds(visit, '$pageview')).toStrictEqual([id, id]);
      expect(await storedId(page)).toBeNull();
      await page.reload();
      await expect(noticeOf(page)).toBeVisible();
      expect(recordedIds(visit, '$pageview')).toStrictEqual([id, id]);
    } else {
      await page.reload();
      await expect.poll(() => recordedIds(visit, '$pageview')).toHaveLength(OPENED_PAGE_COUNT);
      expect(new Set(recordedIds(visit, '$pageview')).size).toBe(OPENED_PAGE_COUNT);
    }
  });
}

test('revocation clears the ID when removal fails and the answer cannot be saved', async ({
  page,
}) => {
  await openRecorded(page, '/');
  expect(await storedId(page)).toBeTruthy();
  await page.addInitScript(
    ([answer, id]) => {
      const remove = Storage.prototype.removeItem.bind(localStorage);
      const removeSession = Storage.prototype.removeItem.bind(sessionStorage);
      const write = Storage.prototype.setItem.bind(localStorage);
      const writeSession = Storage.prototype.setItem.bind(sessionStorage);
      Storage.prototype.removeItem = function removeItem(name): void {
        if (name === id) {
          throw new DOMException('Cannot remove', 'SecurityError');
        }
        (this === localStorage ? remove : removeSession)(name);
      };
      Storage.prototype.setItem = function setItem(name, value): void {
        if (name === answer) {
          throw new DOMException('Cannot write', 'QuotaExceededError');
        }
        (this === localStorage ? write : writeSession)(name, value);
      };
    },
    [COOKIE_CHOICE_STORAGE_KEY, RECORDER_ID_STORAGE_KEY] as const,
  );
  await page.reload();
  await scrollToEnd(page);
  await page.getByRole('button', { name: copy.text.cookieSettingsLabel }).click();
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  expect(await storedId(page)).toBe('');
  const choice = await storedValue(page, COOKIE_CHOICE_STORAGE_KEY);
  expect(choice).toBeNull();
});

test('revoking before idle removes the previous ID without starting the client', async ({
  page,
}) => {
  const visit = await openRecorded(page, '/');
  const previous = await storedId(page);
  expect(previous).toBeTruthy();
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'requestIdleCallback', {
      value(start: IdleRequestCallback): number {
        const release = ({ key }: KeyboardEvent): void => {
          if (key === 'Escape') {
            removeEventListener('keydown', release);
            start({ didTimeout: false, timeRemaining: () => 0 });
          }
        };
        addEventListener('keydown', release);
        return 1;
      },
    });
  });
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  expect(await storedId(page)).toBe(previous);
  const requests: string[] = [];
  page.on('request', (request) => {
    if (recorderHosts.has(new URL(request.url()).hostname)) {
      requests.push(request.url());
    }
  });
  await scrollToEnd(page);
  await page.getByRole('button', { name: copy.text.cookieSettingsLabel }).click();
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  expect(await storedId(page)).toBeNull();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: copy.text.cookieSettingsLabel }).click();
  await expect(noticeOf(page)).toBeVisible();
  expect(await storedId(page)).toBeNull();
  expect(requests).toStrictEqual([]);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await page.keyboard.press('Escape');
  await expect.poll(() => recordedIds(visit, '$pageview')).toHaveLength(OPENED_PAGE_COUNT);
  const current = await storedId(page);
  expect(current).toBeTruthy();
  expect(current).not.toBe(previous);
  expect(recordedIds(visit, '$pageview')).toStrictEqual([previous, current]);
});

test('nothing records the visit before the visitor accepts', async ({ page }) => {
  const visit = await watchMetrics(page);
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await page.locator('[data-part="label-order-link"]').press('Enter');
  expect(await storedId(page)).toBeNull();
  expect(visit.hosts.filter((host) => recorderHosts.has(host))).toStrictEqual([]);
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  expect(recorderText(visit)).not.toContain('whatsapp_clicked');
});

test('the answer in another tab stops the recording and starts it again', async ({
  context,
  page,
}) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  await page.goto(PRIVACY_PATH);
  await expect.poll(() => recorderText(visit)).toContain('$pageview');
  const previous = await storedId(page);
  expect(previous).toBeTruthy();
  await answerInNewTab(context, CookieChoice.REFUSED);
  await expectHeardAnswer(page, CookieChoice.REFUSED);
  expect(await storedId(page)).toBeNull();
  const link = page.getByRole('main').getByRole('link', { name: copy.text.whatsappWord });
  await link.click();
  expect(recorderText(visit)).not.toContain('whatsapp_clicked');
  await answerInNewTab(context, CookieChoice.ACCEPTED);
  await expectHeardAnswer(page, CookieChoice.ACCEPTED);
  const current = await storedId(page);
  expect(current).toBeTruthy();
  expect(current).not.toBe(previous);
  await link.click();
  await expect
    .poll(() => recordedEvents(visit, RecordedEvent.WHATSAPP_CLICKED))
    .toStrictEqual([{ location: 'privacy-policy' }]);
  expect(recordedIds(visit, RecordedEvent.WHATSAPP_CLICKED)).toStrictEqual([current]);
});

test('the first click after accepting again uses the new ID without a reload', async ({ page }) => {
  const visit = await openRecorded(page, PRIVACY_PATH);
  const previous = await storedId(page);
  expect(previous).toBeTruthy();
  await scrollToEnd(page);
  const settings = page.getByRole('button', { name: copy.text.cookieSettingsLabel });
  await settings.click();
  await noticeOf(page).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  expect(await storedId(page)).toBeNull();
  await settings.click();
  await noticeOf(page).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  const current = await storedId(page);
  expect(current).toBeTruthy();
  expect(current).not.toBe(previous);
  await page.getByRole('main').getByRole('link', { name: copy.text.whatsappWord }).click();
  await expect
    .poll(() => recordedIds(visit, RecordedEvent.WHATSAPP_CLICKED))
    .toStrictEqual([current]);
});

test('two active tabs share a fresh ID after revocation and acceptance', async ({
  context,
  page,
}) => {
  const visit = await openRecorded(page, PRIVACY_PATH);
  const previous = await storedId(page);
  const other = await context.newPage();
  await prepareVisitor(other, null);
  await other.goto(PRIVACY_PATH);
  await expect.poll(() => recordedIds(visit, '$pageview')).toStrictEqual([previous, previous]);
  await scrollToEnd(other);
  const settings = other.getByRole('button', { name: copy.text.cookieSettingsLabel });
  await settings.click();
  await noticeOf(other).getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expectHeardAnswer(page, CookieChoice.REFUSED);
  expect(await storedId(page)).toBeNull();
  await settings.click();
  await noticeOf(other).getByRole('button', { name: copy.text.cookieAcceptLabel }).click();
  await expectHeardAnswer(page, CookieChoice.ACCEPTED);
  const current = await storedId(page);
  expect(current).toBeTruthy();
  expect(current).not.toBe(previous);
  for (const tab of [page, other]) {
    await tab.getByRole('main').getByRole('link', { name: copy.text.whatsappWord }).click();
  }
  await expect
    .poll(() => recordedIds(visit, RecordedEvent.WHATSAPP_CLICKED))
    .toStrictEqual([current, current]);
});

test('clearing the answer in another tab removes the ID and asks again', async ({
  context,
  page,
}) => {
  await openRecorded(page, '/');
  expect(await storedId(page)).toBeTruthy();
  const tab = await context.newPage();
  await tab.addInitScript((key) => {
    localStorage.removeItem(key);
  }, COOKIE_CHOICE_STORAGE_KEY);
  await tab.goto('/apple-touch-icon.png');
  await expect(noticeOf(page)).toBeVisible();
  expect(await storedId(page)).toBeNull();
});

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

async function expectHeardAnswer(page: Page, choice: CookieChoice): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-heard-answer', choice);
}

function noticeOf(page: Page): Locator {
  return page.getByRole('region', { name: copy.text.cookieBannerTitle });
}

function storedId(page: Page): Promise<string | null> {
  return storedValue(page, RECORDER_ID_STORAGE_KEY);
}

async function storedValue(page: Page, key: string): Promise<string | null> {
  const { origins } = await page.context().storageState();
  const site = origins.find(({ origin }) => origin === METRICS_ADDRESS);
  return site?.localStorage.find(({ name }) => name === key)?.value ?? null;
}
