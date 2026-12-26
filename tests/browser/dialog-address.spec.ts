import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelSizeTitle } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  dialogGallery,
  expectPhoto,
  galleryItems,
  kitViews,
  openPhoto,
  pageGallery,
  photoButton,
} from '#tests/browser/helpers/label-gallery';
import { settlePage } from '#tests/browser/helpers/motion';
import { laptopViewport } from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Laura';
const EDGE_IN_PIXELS = 2;
const KIT_NAME = 'Kit Básico';
const KIT_PATH = '/catalogo/kit-basico';
const PLACE_TOLERANCE_IN_PIXELS = 1;
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const backButton = {
  close: async (page: Page): Promise<void> => {
    await page.goBack();
  },
  screen: {},
  way: 'the back button',
};
const closings = [
  {
    close: async (page: Page): Promise<void> => {
      await page.getByRole('button', { name: copy.text.closeButton }).click();
    },
    screen: {},
    way: 'the close button',
  },
  {
    close: async (page: Page): Promise<void> => {
      await page.keyboard.press('Escape');
    },
    screen: {},
    way: 'Escape',
  },
  {
    close: async (page: Page): Promise<void> => {
      await page.mouse.click(EDGE_IN_PIXELS, EDGE_IN_PIXELS);
    },
    screen: { viewport: laptopViewport },
    way: 'a click outside',
  },
  backButton,
];

for (const { close, screen, way } of closings) {
  test.describe(`with ${way}`, () => {
    test.use(screen);

    test(`${way} closes the photo and keeps the page, the order, and its place @safari`, async ({
      page,
    }) => {
      await page.goto(KIT_PATH);
      await nameField(page).fill(CHILD_NAME);
      await choicesOf(pageGallery(page)).first().click();
      const opener = photoButton(pageGallery(page));
      await opener.scrollIntoViewIfNeeded();
      await settlePage(page);
      const before = await boxOf(opener);
      await opener.click();
      await expect(page).toHaveURL(`${KIT_PATH}?foto`);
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
      for (const gallery of [pageGallery(page), pageGallery(page)]) {
        await photoButton(gallery).click();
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
      await page.goto(`${KIT_PATH}?foto=medias`);
      await choicesOf(dialogGallery(page)).last().click();
      await settlePage(page);
      await close(page);
      await expect(dialogOf(page)).toBeHidden();
      await expect(page).toHaveURL(KIT_PATH);
      await expect(page.getByRole('heading', { level: 1, name: KIT_NAME })).toBeVisible();
    });
  });
}

for (const { close, screen, way } of closings.filter((closing) => closing !== backButton)) {
  test.describe(`with ${way}`, () => {
    test.use(screen);

    test(`${way} closes a dialog that came from a link at once @safari`, async ({ page }) => {
      await page.goto('/');
      await page.goto(`${KIT_PATH}?foto=medias`);
      await expect(dialogOf(page)).toBeVisible();
      await settlePage(page);
      await close(page);
      await expect(dialogOf(page)).toBeHidden();
      await expect(page).toHaveURL(KIT_PATH);
      await page.goBack();
      await expect(page).toHaveURL('/');
    });
  });
}

test('the enlarged picture has an address of its own', async ({ page }) => {
  await page.goto(KIT_PATH);
  await openPhoto(page);
  await expect(page).toHaveURL(`${KIT_PATH}?foto`);
  await expect(page.getByRole('dialog', { name: KIT_NAME })).toBeVisible();
});

test('the address of the enlarged picture opens it @safari', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto`);
  await expect(page.getByRole('dialog', { name: KIT_NAME })).toBeVisible();
});

test('the address follows the photo without another step in the history', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  for (const [index, view] of [...kitViews.entries()].toReversed()) {
    await choicesOf(gallery).nth(index).click();
    await expect(page).toHaveURL(`${KIT_PATH}?foto${view.length > 0 ? `=${view}` : ''}`);
  }
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await expect(page).toHaveURL(KIT_PATH);
});

for (const { path, views } of galleryItems) {
  test(`every photo of ${path} has an address that opens it, on the page too @safari`, async ({
    page,
  }) => {
    for (const view of views.slice(1)) {
      await page.goto(`${path}?foto=${view}`);
      await expectPhoto(dialogGallery(page), view);
      await expect(page).toHaveURL(`${path}?foto=${view}`);
      await page.keyboard.press('Escape');
      await expect(dialogOf(page)).toBeHidden();
      await expectPhoto(pageGallery(page), view);
    }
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
  await expectPhoto(dialogGallery(page), 'medias');
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await expect(page).toHaveURL('/');
});

test('the forward button opens the same photo again @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  await choicesOf(await openPhoto(page))
    .last()
    .click();
  await expect(page).toHaveURL(`${KIT_PATH}?foto=grandes`);
  await page.goBack();
  await expect(dialogOf(page)).toBeHidden();
  await page.goForward();
  await expectPhoto(dialogGallery(page), 'grandes');
  await expect(page).toHaveURL(`${KIT_PATH}?foto=grandes`);
});

test('the pages before and after a dialog still open with the buttons of the browser', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: KIT_NAME }).click();
  await expect(page).toHaveURL(KIT_PATH);
  await openPhoto(page);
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
  await page.goto('/?foto');
  await expect(page).toHaveURL('/');
  await expect(dialogOf(page)).toBeHidden();
});

test('an address with a photo that the item does not have shows its first one', async ({
  page,
}) => {
  await page.goto(`${STICKER_PATH}?foto=pequenas`);
  await expectPhoto(dialogGallery(page), '');
  await expect(page).toHaveURL(`${STICKER_PATH}?foto`);
});

test('an address with a size that the home page does not have shows the whole desk', async ({
  page,
}) => {
  await page.goto('/?onde-usar=copos');
  await expectPhoto(dialogGallery(page), '');
  await expect(page).toHaveURL('/?onde-usar');
});

test('the rest of the address stays while a dialog opens and closes', async ({ page }) => {
  await page.goto(`${KIT_PATH}?origem=story#content`);
  await openPhoto(page);
  await expect(page).toHaveURL(`${KIT_PATH}?origem=story&foto#content`);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(`${KIT_PATH}?origem=story#content`);
});

test('the order that starts at the address of a dialog links to the page alone', async ({
  page,
}) => {
  await page.goto(`${KIT_PATH}?foto`);
  const link = page.locator('a[href^="https://wa.me/"]').first();
  await expect(link).toHaveAttribute('href', /kit-basico/u);
  await expect(link).not.toHaveAttribute('href', /foto/u);
});

test('search engines read one address for the page and its dialogs', async ({ page }) => {
  await page.goto(KIT_PATH);
  const canonical = page.locator('link[rel="canonical"]');
  const href = (await canonical.getAttribute('href')) ?? '';
  expect(new URL(href).pathname).toBe(KIT_PATH);
  await page.goto(`${KIT_PATH}?foto`);
  await expect(canonical).toHaveAttribute('href', href);
});

function dialogOf(page: Page): Locator {
  return page.getByRole('dialog');
}

function nameField(page: Page): Locator {
  return page.getByRole('textbox', { name: copy.text.childNameLabel });
}
