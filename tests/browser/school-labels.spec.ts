import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  copy,
  labelOrderGreeting,
  labelOrderName,
  productionTimeAnswer,
  productionTimeNote,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSchool,
  schoolLabelTheme,
} from '#source/copy';
import { productionTimeRange } from '#source/production-time';
import { schoolLabelPath } from '#source/school-label-path';
import { activeSchoolLabels } from '#source/school-labels';
import { pickupSentence } from '#source/shop';
import { boxOf } from '#tests/browser/helpers/boxes';
import { openPhoto, pageGallery, photoButton } from '#tests/browser/helpers/item-gallery';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settle } from '#tests/browser/helpers/motion';
import { reachableLink } from '#tests/browser/helpers/navigation';
import { orderMessage } from '#tests/browser/helpers/order-message';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Helena';
const CLASS_NAME = 'Jardim';
const EDGE_IN_PIXELS = 2;
const KIT_NAME = 'Kit Básico';
const KIT_PATH = '/catalogo/kit-basico';
const MATERIAL_LINES = 2;
const PAGE_LINES = 2;
const SCHOOL_NAME = 'Colégio Nossa Senhora de Lourdes';
const THEME_NAME = 'Capivara';

test('the top of the home page offers only the order, in the middle', async ({ page }) => {
  await page.goto('/');
  const actions = page.locator('[data-part="hero-actions"]');
  const order = actions.getByRole('link');
  await expect(order).toHaveCount(1);
  const area = await boxOf(actions);
  const button = await boxOf(order);
  const spaceBefore = button.x - area.x;
  const spaceAfter = area.x + area.width - button.x - button.width;
  expect(Math.abs(spaceBefore - spaceAfter)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

test('the order and the total of a sheet follow the chosen size and material', async ({ page }) => {
  await page.goto('/catalogo/cartela-avulsa');
  const main = page.getByRole('main');
  const total = page.locator('[data-part="order-total"]');
  await expect(total).toContainText('R$ 15,00');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(total).toContainText('R$ 20,00');
  await main.getByRole('radio', { name: '20 etiquetas' }).check();
  await expect(total).toContainText('R$ 20,00');
  const message = await orderMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 20,00'));
  expect(message).toContain(schoolLabelQuantity('20 unidades, tamanho M'));
});

test('the products follow the order of the shop', async ({ page }) => {
  await page.goto('/');
  const names = page.locator('[data-part="item-card"]:not([aria-hidden="true"] > *) > strong');
  await expect(names).toHaveText([
    'Kit Maternal',
    'Kit Básico',
    'Kit Ideal',
    'Kit Completo',
    'Adesivo vinil',
    'Chaveiro',
    'Cartela avulsa',
    'Cartela avulsa mista',
  ]);
});

test('the prices of the two loose sheets stand at the same height', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-part="item-card"]');
  const plain = cards.filter({ hasText: /Cartela avulsa(?! mista)/u });
  const mixed = cards.filter({ hasText: 'Cartela avulsa mista' });
  await expect(async () => {
    for (const part of ['item-card-original-price', 'item-card-price']) {
      const selector = `[data-part="${part}"]`;
      const plainBox = await boxOf(plain.locator(selector));
      const mixedBox = await boxOf(mixed.locator(selector));
      expect(Math.abs(plainBox.y - mixedBox.y)).toBeLessThan(EDGE_IN_PIXELS);
    }
  }).toPass();
});

test('the quantities of the two loose sheets stand at the same height', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-part="item-card"]');
  const plain = cards
    .filter({ hasText: /Cartela avulsa(?! mista)/u })
    .locator('[data-part="item-card-quantity"]');
  const mixed = cards
    .filter({ hasText: 'Cartela avulsa mista' })
    .locator('[data-part="item-card-quantity"]');
  await expect(plain).toHaveText('De 8 a 40 etiquetas');
  await expect(mixed).toHaveText('18 etiquetas');
  await expect(async () => {
    const plainBox = await boxOf(plain);
    const mixedBox = await boxOf(mixed);
    expect(Math.abs(plainBox.height - mixedBox.height)).toBeLessThan(EDGE_IN_PIXELS);
    expect(Math.abs(plainBox.y - mixedBox.y)).toBeLessThan(EDGE_IN_PIXELS);
  }).toPass();
});

test('a card says little and the page of the label says it all', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('main').getByRole('link', { name: KIT_NAME });
  const details = [
    '11 etiquetas 6x8 cm',
    '12 etiquetas 3x5 cm',
    '30 etiquetas 2x5 cm',
    'Na compra deste kit, você ganha um chaveiro de brinde.',
  ];
  await expect(card).toContainText('53 etiquetas');
  for (const text of details) {
    await expect(card).not.toContainText(text);
  }
  await card.click();
  await expect(page.locator('[data-part="included-sizes"]')).toContainText('53 etiquetas no total');
  const detail = page.locator('[data-part="item-page"]');
  for (const text of details) {
    await expect(detail).toContainText(text);
  }
});

test('a kit tells its material at the top alone', async ({ page }) => {
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="item-summary-material"]')).toHaveText(
    'Papel fotográfico gloss Ideal para itens não laváveis',
  );
  await expect(page.locator('[data-part="included-sizes"]')).not.toContainText('Papel');
});

test('every label tells its material and its use below its name on a tablet @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(tabletViewport);
  for (const { material, materialUse, slug } of await activeSchoolLabels()) {
    await page.goto(`/catalogo/${slug}`);
    const words = page.locator('[data-part="item-summary-material"]');
    await expect(words, slug).toHaveText(`${material} ${materialUse}`);
    await expect.poll(() => lineCounts(words), slug).toStrictEqual([MATERIAL_LINES]);
    const name = await boxOf(page.locator('[data-part="item-summary-title"]'));
    const box = await boxOf(words);
    expect(box.x, slug).toBe(name.x);
    expect(box.y, slug).toBeGreaterThanOrEqual(name.y + name.height);
  }
});

test('a card shows its price before and after the reduction', async ({ page }) => {
  await page.goto('/');
  const kit = page.getByRole('main').getByRole('link', { name: KIT_NAME });
  await expect(kit).toContainText('De R$ 36,50 por apenas');
  await expect(kit).toContainText('R$ 32,90');
});

test('a former price shows once in a page', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-part="item-card"]');
  await expect(cards.first()).toBeVisible();
  await expect(cards.locator('[data-amount="former"]')).toHaveCount(await cards.count());
  await page.goto('/catalogo/adesivo-de-vinil');
  const main = page.getByRole('main');
  const formerPrices = main.locator('[data-amount="former"]').filter({ visible: true });
  await expect(formerPrices).toHaveText(['R$ 7,90']);
  const choices = main.getByRole('radio');
  const names = ['2 unidades R$ 7,00', '5 unidades R$ 14,00'];
  await expect(choices).toHaveCount(names.length);
  for (const [index, name] of names.entries()) {
    await expect(choices.nth(index)).toHaveAccessibleName(name);
  }
});

test('the pages offer delivery in Aracaju and not in the whole country', async ({ page }) => {
  for (const path of ['/', KIT_PATH]) {
    await page.goto(path);
    await expect(page).not.toHaveTitle(/envio|brasil/iu);
    await expect(page.locator('body')).not.toContainText(/\benvios?\b|correios|todo o brasil/iu);
    await expect(page.getByRole('contentinfo')).toContainText('Aracaju');
  }
});

test('the questions tell the payment and the delivery and a label does not ask', async ({
  page,
}) => {
  const productionTime = productionTimeRange(await activeSchoolLabels());
  await page.goto('/');
  for (const [question, answer] of [
    [copy.text.faqPaymentQuestion, copy.text.faqPaymentAnswer],
    [copy.text.faqDeliveryQuestion, `${copy.text.faqDeliveryAnswer}\n${pickupSentence()}`],
    [copy.text.faqProductionTimeQuestion, productionTimeAnswer(productionTime)],
  ] as const) {
    const item = page.locator('[data-part="faq-item"]', { hasText: question });
    await item.locator('summary').click();
    await expect(item.locator('[data-part="faq-answer"] p')).toHaveText(answer.split('\n'));
    await expect(item.locator('[data-part="faq-answer"]')).toBeVisible();
    await settle(item);
  }
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="item-form"]').getByRole('radio')).toHaveCount(0);
});

test('every label tells its own production time', async ({ page }) => {
  const labels = await activeSchoolLabels();
  expect(labels).not.toHaveLength(0);
  for (const { productionBusinessDays, slug } of labels) {
    await page.goto(schoolLabelPath(slug));
    const form = page.locator('[data-part="item-form"]');
    await expect(form).toContainText(productionTimeNote(productionBusinessDays));
  }
});

test('a label opens its photos without leaving the page @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const opener = photoButton(pageGallery(page));
  const dialog = page.getByRole('dialog', { name: KIT_NAME });
  await expect(dialog).toBeHidden();
  await opener.click();
  await expect(dialog).toContainText('6x8 cm');
  await expect(page).toHaveURL(`${KIT_PATH}?foto`);
  await dialog.getByRole('button', { name: copy.text.closeButton }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(KIT_PATH);
  await expect(opener).toBeFocused();
});

test('the enlarged photos close with the keyboard and with a click outside', async ({ page }) => {
  await page.goto(KIT_PATH);
  const opener = photoButton(pageGallery(page));
  const dialog = page.getByRole('dialog', { name: KIT_NAME });
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.setViewportSize(laptopViewport);
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(EDGE_IN_PIXELS, EDGE_IN_PIXELS);
  await expect(dialog).toBeHidden();
});

test('only a sheet warns that its amounts are fixed', async ({ page }) => {
  await page.goto('/catalogo/cartela-avulsa');
  const notice = page.locator('[data-part="sheet-notice"]');
  await expect(notice.filter({ visible: true })).toContainText(copy.text.sheetNotice);
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="item-form"]')).toBeVisible();
  await expect(notice).toHaveCount(0);
});

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the warning of a sheet reads as one text with the approval of the art at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/cartela-avulsa');
    const approval = page.getByText(copy.text.artApprovalNote);
    const notice = page.locator('[data-part="form-notice"]');
    await expect(notice).toBeVisible();
    await expect(notice.locator('[data-part="divider"]')).toHaveCount(0);
    const warning = notice.locator('[data-part="sheet-notice"]');
    for (const property of ['color', 'font-size', 'line-height']) {
      const value = await approval.evaluate(
        (element, name) => getComputedStyle(element).getPropertyValue(name),
        property,
      );
      await expect(warning).toHaveCSS(property, value);
    }
  });
}

test('the mixed sheet offers both materials in the order', async ({ page }) => {
  await page.goto('/catalogo/cartela-avulsa-mista');
  await expect(page.locator('[data-part="included-sizes"]')).toContainText('18 etiquetas no total');
  const main = page.getByRole('main');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  const message = await orderMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 20,00'));
});

test('the gift of the kits points at a keychain that swings', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const gift = page.locator('[data-part="gift-keychain"]');
  await expect(gift).toHaveText(copy.text.labelFactGift);
  await gift.scrollIntoViewIfNeeded();
  for (const part of ['gift-arrow', 'gift-keychain-picture']) {
    const moving = gift.locator(`[data-part="${part}"]`);
    await expect(moving).toHaveCSS('animation-play-state', 'running');
    await expect(moving).not.toHaveCSS('animation-name', 'none');
  }
});

test('every section title takes a single line, except the one beside a photo @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  await page.goto('/');
  const titles = page.locator('[data-part="section-title"]');
  const longTitles = async (): Promise<string[]> => {
    const lines = await lineCounts(titles);
    const names = await titles.allInnerTexts();
    return names.filter((_name, index) => lines[index] !== 1);
  };
  await expect.poll(longTitles).toStrictEqual([copy.text.aboutUsStoryHeading]);
});

test('the name of every label takes a single line at the top @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/catalogo/${slug}`);
    const name = page.locator('[data-part="item-summary-title"]');
    await expect(name).toBeVisible();
    await expect.poll(() => lineCounts(name), slug).toStrictEqual([1]);
  }
});

test('the picture of a label opens inside the screen and Escape closes it', async ({ page }) => {
  await page.goto(KIT_PATH);
  await openPhoto(page);
  const dialog = page.getByRole('dialog', { name: KIT_NAME });
  await expect(dialog.locator('[data-part="gallery-frame"]')).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the name of a label comes above its picture and its order @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const summary = await boxOf(page.locator('[data-part="item-summary"]'));
  const form = await boxOf(page.locator('[data-part="item-form"]'));
  const picture = await boxOf(page.locator('[data-part="item-page-photos"]'));
  expect(summary.x).toBeLessThanOrEqual(picture.x);
  expect(summary.x + summary.width).toBeCloseTo(form.x + form.width, 0);
  for (const part of [form, picture]) {
    expect(summary.y + summary.height).toBeLessThanOrEqual(part.y + 1);
  }
});

test('the label page goes back to the kits of the home page', async ({ page }) => {
  await page.goto(KIT_PATH);
  const link = await reachableLink(page, copy.text.schoolLabelsNavigationLabel);
  await link.click();
  await expect(page).toHaveURL('/#kits');
  const kits = page.getByRole('region', { exact: true, name: copy.text.labelKitsChip });
  await expect(kits).toBeInViewport();
  await kits.getByRole('link', { name: KIT_NAME }).click();
  const detail = page.locator('[data-part="item-page"]');
  await detail.getByRole('link', { exact: true, name: copy.text.homeLinkLabel }).click();
  await expect(page).toHaveURL('/');
  await expect(kits).toBeInViewport();
});

test('the quote carries the details of the form', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillLabel(page);
  const message = await orderMessage(page);
  expect(message.split('\n').slice(0, -PAGE_LINES)).toStrictEqual([
    labelOrderGreeting(KIT_NAME),
    labelOrderName(CHILD_NAME),
    schoolLabelSchool(SCHOOL_NAME),
    schoolLabelClass(CLASS_NAME),
    schoolLabelTheme(THEME_NAME),
    schoolLabelPrice('R$ 32,90'),
  ]);
});

async function fillLabel(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await main.getByLabel(copy.text.childNameLabel, { exact: true }).fill(CHILD_NAME);
  await main.getByLabel(copy.text.schoolNameLabel, { exact: true }).fill(SCHOOL_NAME);
  await main.getByLabel(copy.text.schoolClassLabel, { exact: true }).fill(CLASS_NAME);
  await main.getByLabel(copy.text.schoolLabelThemeLabel, { exact: true }).fill(THEME_NAME);
}
