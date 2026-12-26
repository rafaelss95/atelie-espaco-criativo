import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { keychainPlaces, stickerPlaces } from '#source/desk-labels';
import { boxesOf, boxOf, centerOf, overlaps } from '#tests/browser/helpers/boxes';
import {
  deskViewports,
  expectLabels,
  expectNear,
  expectNearMarks,
  expectOneHeight,
  expectSteadyLoading,
  fillOrder,
  openCrowdedDesk,
  openDesk,
} from '#tests/browser/helpers/label-desk';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const desks = [
  {
    names: [
      copy.text.labelDeskWhole,
      copy.text.labelDeskBottles,
      copy.text.labelDeskContainers,
      copy.text.labelDeskCups,
    ],
    path: '/catalogo/adesivo-de-vinil',
    places: stickerPlaces,
    things: [
      copy.text.labelDeskWholeThings,
      copy.text.labelDeskBottlesPlace,
      copy.text.labelDeskContainersPlace,
      copy.text.labelDeskCupsPlace,
    ],
  },
  {
    names: [
      copy.text.labelDeskWhole,
      copy.text.labelDeskBackpacks,
      copy.text.labelDeskPencilCases,
      copy.text.labelDeskLunchBags,
    ],
    path: '/catalogo/chaveiro',
    places: keychainPlaces,
    things: [
      copy.text.labelDeskWholeThings,
      copy.text.labelDeskBackpacksPlace,
      copy.text.labelDeskPencilCasesPlace,
      copy.text.labelDeskLunchBagsPlace,
    ],
  },
];

for (const { names, path, places, things } of desks) {
  test(`every label on the desk of ${path} takes the order, and each button says its place @safari`, async ({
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
    const buttons = desk.locator('[data-part="radio-button"]');
    await expect(buttons.locator('strong')).toHaveText(names);
    await expect(buttons.locator('[data-part="label-desk-things"]')).toHaveText(things);
  });

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`each place on the desk of ${path} comes near with its labels at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const desk = await openCrowdedDesk(page, path);
      const marks = new Set(places.map((place) => place.mark));
      await expectNearMarks(page, desk, [...marks]);
    });
  }

  for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
    test(`each place on the desk of ${path} has the icon of its button, which covers no name at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const desk = await openCrowdedDesk(page, path);
      const labels = await boxesOf(desk.locator('[data-part="label-desk-name"]'));
      const marks = new Set(places.map((place) => place.mark));
      await expect(desk.locator('[data-part="label-desk-pin"]')).toHaveCount(marks.size);
      for (const mark of marks) {
        const pin = desk.locator(`[data-part="label-desk-pin"][data-mark="${mark}"]`);
        const pinBox = await boxOf(pin);
        expect(labels.filter((label) => overlaps(label, pinBox))).toStrictEqual([]);
        const size = desk
          .locator('[data-part="radio-button"]')
          .filter({ has: page.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`) });
        const drawing = await size.locator('svg').first().innerHTML();
        expect(await pin.locator('svg').innerHTML()).toBe(drawing);
        await pin.click();
        await settlePage(page);
        await expectNear(desk, mark);
        await desk.getByRole('radio', { name: copy.text.labelDeskWhole }).click();
        await settlePage(page);
      }
    });
  }

  for (const viewport of [
    { height: 553, width: 375 },
    { height: 568, width: 320 },
  ]) {
    test(`every name stays inside its button on the desk of ${path} at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const desk = await openDesk(page);
      for (const button of await desk.locator('[data-part="radio-button"]').all()) {
        const box = await boxOf(button);
        const name = await boxOf(button.locator('strong'));
        expect(name.x).toBeGreaterThan(box.x);
        expect(name.x + name.width).toBeLessThan(box.x + box.width);
      }
    });
  }

  test(`every button takes the same room on the desk of ${path} at 375 pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 553, width: 375 });
    await page.goto(path);
    const desk = await openDesk(page);
    const buttons = await boxesOf(desk.locator('[data-part="radio-button"]'));
    const widths = buttons.map(({ width }) => Math.round(width));
    expect(new Set(widths).size).toBe(1);
  });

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

  for (const viewport of [
    desktopViewport,
    phoneViewport,
    narrowPhoneViewport,
    sidewaysPhoneViewport,
    { height: 882, width: 344 },
  ]) {
    test(`every button of the desk of ${path} says its place in one line at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const desk = await openDesk(page);
      const lines = await lineCounts(desk.locator('[data-part="label-desk-things"]'));
      expect(new Set(lines)).toStrictEqual(new Set([1]));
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
