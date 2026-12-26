import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelSizeTitle } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';

const CHILD_NAME = 'Laura';
const EDGE_IN_PIXELS = 2;
const KEYCHAIN_PATH = '/catalogo/chaveiro';
const KIT_NAME = 'Kit Básico';
const KIT_PATH = '/catalogo/kit-basico';
const PLACE_TOLERANCE_IN_PIXELS = 1;
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const backButton = {
  close: async (page: Page): Promise<void> => {
    await page.goBack();
  },
  way: 'the back button',
};
const closings = [
  {
    close: async (page: Page): Promise<void> => {
      await page.getByRole('button', { name: copy.text.closeButton }).click();
    },
    way: 'the close button',
  },
  {
    close: async (page: Page): Promise<void> => {
      await page.keyboard.press('Escape');
    },
    way: 'Escape',
  },
  {
    close: async (page: Page): Promise<void> => {
      await page.mouse.click(EDGE_IN_PIXELS, EDGE_IN_PIXELS);
    },
    way: 'a click outside',
  },
  backButton,
];

for (const { close, way } of closings) {
  test(`${way} closes the desk and keeps the page, the order, and its place @safari`, async ({
    page,
  }) => {
    await page.goto(KIT_PATH);
    await nameField(page).fill(CHILD_NAME);
    const opener = usesButton(page);
    await opener.scrollIntoViewIfNeeded();
    await settlePage(page);
    const before = await boxOf(opener);
    await opener.click();
    await expect(page).toHaveURL(`${KIT_PATH}?onde-usar=tudo`);
    await settlePage(page);
    await close(page);
    await expect(dialogOf(page)).toBeHidden();
    await expect(page).toHaveURL(KIT_PATH);
    await expect(nameField(page)).toHaveValue(CHILD_NAME);
    const after = await boxOf(opener);
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(PLACE_TOLERANCE_IN_PIXELS);
  });

  test(`no step is left in the history after ${way} @safari`, async ({ page }) => {
    await page.goto('/');
    await page.goto(KIT_PATH);
    for (const opener of [usesButton(page), usesButton(page)]) {
      await opener.click();
      await settlePage(page);
      await close(page);
      await expect(dialogOf(page)).toBeHidden();
      await expect(page).toHaveURL(KIT_PATH);
    }
    await page.goBack();
    await expect(page).toHaveURL('/');
  });

  test(`${way} closes a dialog that came from a link, after a touch on it @safari`, async ({
    page,
  }) => {
    await page.goto(`${KIT_PATH}?onde-usar=medias`);
    await sizeButton(page, 'G').click();
    await settlePage(page);
    await close(page);
    await expect(dialogOf(page)).toBeHidden();
    await expect(page).toHaveURL(KIT_PATH);
    await expect(page.getByRole('heading', { level: 1, name: KIT_NAME })).toBeVisible();
  });
}

for (const { close, way } of closings.filter((closing) => closing !== backButton)) {
  test(`${way} closes a dialog that came from a link at once @safari`, async ({ page }) => {
    await page.goto('/');
    await page.goto(`${KIT_PATH}?onde-usar=medias`);
    await expect(dialogOf(page)).toBeVisible();
    await settlePage(page);
    await close(page);
    await expect(dialogOf(page)).toBeHidden();
    await expect(page).toHaveURL(KIT_PATH);
    await page.goBack();
    await expect(page).toHaveURL('/');
  });
}

test('the enlarged picture has an address of its own', async ({ page }) => {
  await page.goto(KIT_PATH);
  await pictureButton(page).click();
  await expect(page).toHaveURL(`${KIT_PATH}?foto=ampliada`);
  await expect(page.getByRole('dialog', { name: KIT_NAME })).toBeVisible();
});

test('the address of the enlarged picture opens it @safari', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto=ampliada`);
  await expect(page.getByRole('dialog', { name: KIT_NAME })).toBeVisible();
});

test('the address follows the size without another step in the history', async ({ page }) => {
  await page.goto(KIT_PATH);
  await usesButton(page).click();
  for (const { mark, view } of [
    { mark: 'P', view: 'pequenas' },
    { mark: 'G', view: 'grandes' },
    { mark: '', view: 'tudo' },
    { mark: 'M', view: 'medias' },
  ]) {
    await sizeButton(page, mark).click();
    await expect(page).toHaveURL(`${KIT_PATH}?onde-usar=${view}`);
  }
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await expect(page).toHaveURL(KIT_PATH);
});

for (const { mark, path, view } of [
  { mark: 'backpack', path: KEYCHAIN_PATH, view: 'mochilas' },
  { mark: 'bottle', path: STICKER_PATH, view: 'garrafas' },
  { mark: 'container', path: STICKER_PATH, view: 'vasilhas' },
  { mark: 'cup', path: STICKER_PATH, view: 'copos' },
  { mark: 'lunch-bag', path: KEYCHAIN_PATH, view: 'lancheiras' },
  { mark: 'pencil-case', path: KEYCHAIN_PATH, view: 'estojos' },
]) {
  test(`the address of ${view} opens the desk near them @safari`, async ({ page }) => {
    await page.goto(`${path}?onde-usar=${view}`);
    await expect(pressedButton(page)).toHaveAttribute('data-mark', mark);
    await expect(page).toHaveURL(`${path}?onde-usar=${view}`);
  });
}

test('a size of the home page has an address that opens it again @safari', async ({ page }) => {
  await page.goto('/');
  await page
    .locator('[data-part="label-size"]')
    .getByRole('button', { description: labelSizeTitle('M', '3x5 cm') })
    .click();
  await expect(page).toHaveURL('/?onde-usar=medias');
  await page.reload();
  await expect(pressedButton(page)).toHaveAttribute('data-mark', 'M');
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await expect(page).toHaveURL('/');
});

test('the forward button opens the desk again, near the same size @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  await usesButton(page).click();
  await sizeButton(page, 'G').click();
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await page.goForward();
  await expect(pressedButton(page)).toHaveAttribute('data-mark', 'G');
  await expect(page).toHaveURL(`${KIT_PATH}?onde-usar=grandes`);
});

test('the pages before and after a dialog still open with the buttons of the browser', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: KIT_NAME }).click();
  await expect(page).toHaveURL(KIT_PATH);
  await usesButton(page).click();
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('[data-part="kit-carousel"]')).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: KIT_NAME })).toBeVisible();
  await expect(page).toHaveURL(KIT_PATH);
  await expect(dialogOf(page)).toBeHidden();
});

test('an address with a dialog that the page does not have shows the page alone', async ({
  page,
}) => {
  await page.goto('/?foto=ampliada');
  await expect(page).toHaveURL('/');
  await expect(dialogOf(page)).toBeHidden();
});

test('an address with a size that the desk does not have shows the whole desk', async ({
  page,
}) => {
  await page.goto(`${STICKER_PATH}?onde-usar=pequenas`);
  await expect(pressedButton(page)).toHaveAttribute('data-mark', '');
  await expect(page).toHaveURL(`${STICKER_PATH}?onde-usar=tudo`);
});

test('the rest of the address stays while a dialog opens and closes', async ({ page }) => {
  await page.goto(`${KIT_PATH}?origem=story#content`);
  await usesButton(page).click();
  await expect(page).toHaveURL(`${KIT_PATH}?origem=story&onde-usar=tudo#content`);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(`${KIT_PATH}?origem=story#content`);
});

test('the order that starts at the address of a dialog links to the page alone', async ({
  page,
}) => {
  await page.goto(`${KIT_PATH}?foto=ampliada`);
  const link = page.locator('a[href^="https://wa.me/"]').first();
  await expect(link).toHaveAttribute('href', /kit-basico/u);
  await expect(link).not.toHaveAttribute('href', /foto/u);
});

test('search engines read one address for the page and its dialogs', async ({ page }) => {
  await page.goto(KIT_PATH);
  const canonical = page.locator('link[rel="canonical"]');
  const href = (await canonical.getAttribute('href')) ?? '';
  expect(new URL(href).pathname).toBe(KIT_PATH);
  await page.goto(`${KIT_PATH}?foto=ampliada`);
  await expect(canonical).toHaveAttribute('href', href);
});

function dialogOf(page: Page): Locator {
  return page.getByRole('dialog');
}

function nameField(page: Page): Locator {
  return page.getByRole('textbox', { name: copy.text.childNameLabel });
}

function pictureButton(page: Page): Locator {
  return page.getByRole('button', { exact: true, name: KIT_NAME });
}

function pressedButton(page: Page): Locator {
  return dialogOf(page).locator('[aria-pressed="true"]');
}

function sizeButton(page: Page, mark: string): Locator {
  return dialogOf(page).locator(`[data-part="label-desk-size"][data-mark="${mark}"]`);
}

function usesButton(page: Page): Locator {
  return page.getByRole('button', { name: copy.text.labelUsesLink });
}
