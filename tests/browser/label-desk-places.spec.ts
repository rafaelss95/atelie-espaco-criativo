import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { keychainPlaces, stickerPlaces } from '#source/desk-labels';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import {
  crowdedOrder,
  deskViewports,
  expectLabels,
  expectNearMarks,
  expectOneHeight,
  expectSteadyLoading,
  fillOrder,
  openDesk,
} from '#tests/browser/helpers/label-desk';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const desks = [
  {
    names: [copy.text.labelDeskWhole, copy.text.labelDeskBottles, copy.text.labelDeskContainers],
    path: '/catalogo/adesivo-de-vinil',
    places: stickerPlaces,
    things: [
      copy.text.labelDeskWholeThings,
      copy.text.labelDeskBottlesPlace,
      copy.text.labelDeskContainersPlace,
    ],
  },
  {
    names: [copy.text.labelDeskWhole, copy.text.labelDeskBackpacks, copy.text.labelDeskPencilCases],
    path: '/catalogo/chaveiro',
    places: keychainPlaces,
    things: [
      copy.text.labelDeskWholeThings,
      copy.text.labelDeskBackpacksPlace,
      copy.text.labelDeskPencilCasesPlace,
    ],
  },
];

for (const { names, path, places, things } of desks) {
  test(`every label on the desk of ${path} takes the order, and the desk has no sizes @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const desk = await openDesk(page);
    await expectLabels(desk, places.length, /^NomeTurma$/u);
    await page.keyboard.press('Escape');
    await expect(desk).toBeHidden();
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    await openDesk(page);
    await expectLabels(desk, places.length, /^Ana ?Clara2º B$/u);
    await expect(desk.locator('[data-part="label-desk-pin"]')).toHaveCount(0);
    const buttons = desk.locator('[data-part="label-desk-size"]');
    await expect(buttons.locator('strong')).toHaveText(names);
    await expect(buttons.locator('[data-part="label-desk-things"]')).toHaveText(things);
  });

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`each place on the desk of ${path} comes near with its labels at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await fillOrder(page, crowdedOrder);
      const desk = await openDesk(page);
      await settlePage(page);
      const marks = new Set(places.map((place) => place.mark));
      await expectNearMarks(page, desk, [...marks]);
    });
  }

  test(`a touch on a thing on the desk of ${path} brings it near`, async ({ page }) => {
    await page.goto(path);
    const desk = await openDesk(page);
    await settlePage(page);
    for (const [index, { thing }] of places.entries()) {
      const label = desk.locator('[data-part="label-desk-name"]').nth(index);
      for (const zoom of [thing, '']) {
        const { left, top } = centerOf(await boxOf(label));
        await page.mouse.click(left, top);
        await settlePage(page);
        await expect(desk).toHaveAttribute('data-zoom', zoom);
      }
    }
  });

  for (const { lineCount, viewport } of [
    { lineCount: 1, viewport: desktopViewport },
    { lineCount: 2, viewport: phoneViewport },
    { lineCount: 2, viewport: sidewaysPhoneViewport },
    { lineCount: 2, viewport: { height: 882, width: 344 } },
  ]) {
    test(`every button of the desk of ${path} has as many lines under its name as fit at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const desk = await openDesk(page);
      const lines = await lineCounts(desk.locator('[data-part="label-desk-things"]'));
      expect(new Set(lines)).toStrictEqual(new Set([lineCount]));
      await settlePage(page);
      await expectNoteInCorner(desk.locator('[data-part="picture-note"]'));
    });
  }

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`the desk of ${path} keeps its height while its picture loads at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await expectSteadyLoading(page, path);
    });
  }
}

for (const viewport of deskViewports) {
  test(`the desks with one size keep one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { path } of desks) {
      await expectOneHeight(page, path);
    }
  });
}
