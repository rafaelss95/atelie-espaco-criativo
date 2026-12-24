import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelDeskNote } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const SMALLEST_GROWTH = 1.1;
const KIT_PATH = '/etiquetas/kit-basico';
const marks = ['P', 'M', 'G'];

for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-basico']) {
  test(`every label on the desk of ${slug} takes the name and the class of the order @safari`, async ({
    page,
  }) => {
    await page.goto(`/etiquetas/${slug}`);
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    const desk = await openDesk(page);
    await expectLabels(desk, /^Ana ?Clara2º B$/u);
    await expect(desk.locator('[data-part="label-desk-name-hint"]')).toBeHidden();
  });
}

test('the labels wait for the order with the words of its fields', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await expectLabels(desk, /^NomeTurma$/u);
  await expect(desk.getByText(copy.text.labelDeskNameHint)).toBeVisible();
  await expect(desk.getByText(copy.text.labelDeskZoomHint)).toBeVisible();
  await expect(desk.locator('[data-part="label-desk-note"]')).toBeHidden();
});

test('the desk follows the order each time it opens', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: 'Ana', schoolClass: '', theme: 'Sereia' });
  const desk = await openDesk(page);
  await expectLabels(desk, /^Ana$/u);
  await expect(desk.getByText(labelDeskNote('Sereia'))).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await fillOrder(page, { name: '', schoolClass: 'Jardim', theme: '' });
  await openDesk(page);
  await expectLabels(desk, /^NomeJardim$/u);
  await expect(desk.getByText(labelDeskNote(''))).toBeVisible();
});

test('a name with marks of a page stays a text', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: '<b>Ana</b>', schoolClass: '' });
  const desk = await openDesk(page);
  await expectLabels(desk, /^<b>Ana<\/b>$/u);
});

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`a long order stays on its labels at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await fillOrder(page, {
      name: 'Maria Eduarda Vasconcelos de Albuquerque',
      schoolClass: 'Educação Infantil Integral Tarde Turma B',
      theme: 'Superheróis'.repeat(marks.length),
    });
    const desk = await openDesk(page);
    await settlePage(page);
    const overlay = page.getByRole('dialog');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await overlay.evaluate(hiddenWidth)).toBeLessThanOrEqual(0);
    const picture = await boxOf(desk.getByRole('img'));
    for (const label of await desk.locator('[data-part="label-desk-name"]').all()) {
      const { width } = await boxOf(label);
      expect(width).toBeLessThan(picture.width / marks.length);
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`each size enlarges its things and goes back at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    await settlePage(page);
    const frame = await boxOf(desk.locator('[data-part="label-desk-frame"]'));
    const picture = desk.getByRole('img');
    const whole = await boxOf(picture);
    for (const mark of marks) {
      const size = desk.locator(`[data-part="label-desk-size"][data-mark="${mark}"]`);
      await size.click();
      await settlePage(page);
      await expect(size).toHaveAttribute('aria-pressed', 'true');
      await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(1);
      const { width } = await boxOf(picture);
      expect(width).toBeGreaterThan(whole.width * SMALLEST_GROWTH);
      for (const label of await desk
        .locator(`[data-part="label-desk-name"][data-mark="${mark}"]`)
        .all()) {
        const box = await boxOf(label);
        expect(box.x).toBeGreaterThanOrEqual(frame.x);
        expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
        expect(box.y).toBeGreaterThanOrEqual(frame.y);
        expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
      }
    }
    await desk.getByRole('button', { name: copy.text.labelDeskWhole }).click();
    await settlePage(page);
    await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(0);
    const { width } = await boxOf(picture);
    expect(Math.abs(width - whole.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

test('a phone on its side keeps the picture beside its sizes @no-tablet', async ({ page }) => {
  await page.setViewportSize(sidewaysPhoneViewport);
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-desk-size"]').last().click();
  await settlePage(page);
  await expect(desk.locator('[data-part="label-desk-frame"]')).toBeInViewport({ ratio: 0.6 });
});

test('a mark on the picture enlarges its size, and a second touch goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-desk-size"][data-mark="M"]');
  const pin = desk.locator('[data-part="label-desk-pin"][data-mark="M"]');
  await pin.click();
  await expect(size).toHaveAttribute('aria-pressed', 'true');
  await settlePage(page);
  await pin.click();
  await expect(size).toHaveAttribute('aria-pressed', 'false');
});

test('the desk opens whole again', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  await desk.locator('[data-part="label-desk-size"]').first().click();
  await page.keyboard.press('Escape');
  await expect(desk).toBeHidden();
  await openDesk(page);
  await expect(desk.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(desk.getByRole('button', { name: copy.text.labelDeskWhole })).toBeHidden();
});

test('the keyboard keeps its place after the whole desk comes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const desk = await openDesk(page);
  const size = desk.locator('[data-part="label-desk-size"][data-mark="G"]');
  await size.press('Enter');
  await desk.getByRole('button', { name: copy.text.labelDeskWhole }).press('Enter');
  await expect(size).toBeFocused();
});

for (const viewport of [desktopViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the desk says that it is illustrative at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const desk = await openDesk(page);
    await settlePage(page);
    await expectNoteInCorner(desk.locator('[data-part="picture-note"]'));
  });
}

async function expectLabels(desk: Locator, text: RegExp): Promise<void> {
  const labels = desk.locator('[data-part="label-desk-name"]');
  await expect(labels).toHaveText(Array.from({ length: 9 }, () => text));
}

async function fillOrder(page: Page, { name, schoolClass, theme = '' }: Order): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

function hiddenWidth(overlay: Element): number {
  return overlay.scrollWidth - overlay.clientWidth;
}

async function openDesk(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: copy.text.labelUsesLink }).click();
  const desk = page.locator('[data-part="label-desk"]');
  await expect(desk).toBeVisible();
  return desk;
}

type Order = { name: string; schoolClass: string; theme?: string };
