import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  copy,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelPrice,
  schoolLabelMaterial,
  schoolLabelQuantity,
  schoolLabelTheme,
} from '#source/copy';
import { pickupSentence } from '#source/store';
import { boxOf, screenOf } from '#tests/browser/helpers/boxes';
import { addToCart, cartOpener, closeCart, openCart } from '#tests/browser/helpers/cart';
import { reachableLink } from '#tests/browser/helpers/navigation';
import { desktopViewport, narrowPhoneViewport } from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Helena';
const CLASS_NAME = 'Jardim';
const EDGE_IN_PIXELS = 2;
const KIT_CARD_NAME = 'Kit Básico';
const KIT_NAME = 'Kit 1 - Básico';
const KIT_PATH = '/etiquetas/kit-basico';
const THEME_NAME = 'Capivara';

test('the home page leads to the school labels', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: copy.text.schoolLabelsLink }).click();
  await expect(page).toHaveURL(/\/etiquetas$/u);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.text.schoolLabelsHeading);
});

test('no page links to the party products', async ({ page }) => {
  for (const path of ['/', '/404.html', '/etiquetas', KIT_PATH]) {
    await page.goto(path);
    await expect(page.locator('a[href^="/catalogo"], a[href^="/produtos"]')).toHaveCount(0);
    await expect(cartOpener(page)).toBeHidden();
  }
});

test('a tap on a label opens its own address', async ({ page }) => {
  await page.goto('/etiquetas');
  await page.getByRole('main').getByRole('link', { name: KIT_CARD_NAME }).click();
  await expect(page).toHaveURL(new RegExp(`${KIT_PATH}$`, 'u'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(KIT_NAME);
});

test('every label has a page of its own with its price', async ({ page }) => {
  await page.goto('/etiquetas');
  const labels = page.locator('[data-part="school-label-link"]');
  await expect(labels).not.toHaveCount(0);
  const addresses: string[] = [];
  for (const label of await labels.all()) {
    addresses.push((await label.getAttribute('href')) ?? '');
  }
  for (const address of addresses) {
    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('R$');
  }
});

test('the order and the price of a sheet follow the chosen size and material', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa');
  const main = page.getByRole('main');
  const summary = page.locator('[data-part="school-label-summary"]');
  await expect(summary).toContainText('R$ 13,50');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(summary).toContainText('de R$ 25,90');
  await expect(summary).toContainText('R$ 23,50');
  await main.getByRole('radio', { name: '40 unidades' }).check();
  await expect(summary).toContainText('R$ 23,50');
  const message = await quoteMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 23,50'));
  expect(message).toContain(schoolLabelQuantity('40 unidades, tamanho P'));
});

test('the products follow the order of the store', async ({ page }) => {
  await page.goto('/etiquetas');
  const names = page.locator('[data-part="school-label-link"] > strong');
  await expect(names).toHaveText([
    'Kit Maternal',
    'Kit Básico',
    'Kit Ideal',
    'Kit Completo',
    copy.text.labelStickersPill,
    copy.text.labelKeychainsPill,
    'Cartela avulsa',
    'Cartela avulsa mista',
    'Coleção Aluninhos',
  ]);
});

test('the prices of the two loose sheets stand at the same height', async ({ page }) => {
  await page.goto('/etiquetas');
  const cards = page.locator('[data-part="school-label-link"]');
  const plain = cards.filter({ hasText: /Cartela avulsa(?! mista)/u });
  const mixed = cards.filter({ hasText: 'Cartela avulsa mista' });
  for (const part of ['label-original-price', 'label-price']) {
    const selector = `[data-part="${part}"]`;
    const plainBox = await boxOf(plain.locator(selector));
    const mixedBox = await boxOf(mixed.locator(selector));
    expect(Math.abs(plainBox.y - mixedBox.y)).toBeLessThan(EDGE_IN_PIXELS);
  }
});

test('the three sizes keep one scale between them', async ({ page }) => {
  await page.goto('/etiquetas');
  const main = page.getByRole('main');
  const measures = main.locator('[data-part="label-size-measure"]');
  const pictures = main.locator('[data-part="label-size-picture"]');
  await expect(pictures).toHaveCount(await measures.count());
  const sides = await pictures.evaluateAll((elements) =>
    elements.flatMap(({ clientHeight, clientWidth }) => [clientHeight, clientWidth]),
  );
  const measureTexts = await measures.allTextContents();
  const centimeters = [...measureTexts.join(' ').matchAll(/\d+/gu)].map(Number);
  expect(centimeters).toHaveLength(sides.length);
  const [side = 0] = sides;
  const [sideInCentimeters = 1] = centimeters;
  const pixelsPerCentimeter = side / sideInCentimeters;
  for (const [index, pixels] of sides.entries()) {
    const expected = (centimeters[index] ?? 0) * pixelsPerCentimeter;
    expect(Math.abs(pixels - expected)).toBeLessThan(EDGE_IN_PIXELS);
  }
});

test('a card says little and the page of the label says it all', async ({ page }) => {
  await page.goto('/etiquetas');
  const card = page.getByRole('main').getByRole('link', { name: KIT_CARD_NAME });
  const details = [
    '11 unidades Tamanho G',
    '12 unidades Tamanho M',
    '30 unidades Tamanho P',
    'Na compra deste kit, você ganha um chaveirinho de brinde.',
  ];
  await expect(card).toContainText('53 etiquetas');
  for (const text of details) {
    await expect(card).not.toContainText(text);
  }
  await card.click();
  await expect(page.locator('[data-part="school-label-summary"]')).toContainText(
    '53 etiquetas no total',
  );
  const facts = page.locator('[data-part="school-label-facts"]');
  for (const text of details) {
    await expect(facts).toContainText(text);
  }
});

test('the kits pass to the side on a phone, with a piece of the next one in sight @no-tablet @safari @touch', async ({
  page,
}) => {
  await page.goto('/etiquetas');
  const kits = page.locator('[data-part="school-label-grid"]').first();
  const cards = kits.getByRole('listitem').filter({ has: page.getByRole('link') });
  await kits.scrollIntoViewIfNeeded();
  await expect(cards.first()).toContainText('Kit Maternal');
  const first = await boxOf(cards.first());
  const second = await boxOf(cards.nth(1));
  const screen = await screenOf(page);
  expect(second.y).toBe(first.y);
  expect(second.x).toBeLessThan(screen.width);
  await kits.evaluate((element) => {
    element.scrollTo({ left: element.scrollWidth });
  });
  await expect(cards.last()).toBeInViewport({ ratio: 0.5 });
  await expect(cards.first()).not.toBeInViewport();
});

test('each kit shows an example picture and its material', async ({ page }) => {
  for (const [name, material] of [
    ['Kit Maternal', 'Todo em vinil lavável'],
    [KIT_CARD_NAME, 'Papel fotográfico gloss'],
  ] as const) {
    await page.goto('/etiquetas');
    const kit = page.getByRole('main').getByRole('link', { name });
    const picture = kit.locator('[data-part="school-label-picture"]');
    await picture.scrollIntoViewIfNeeded();
    await expect
      .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await kit.click();
    await expect(page.locator('[data-part="school-label-material"]')).toContainText(material);
  }
});

test('a label shows its price before and after the reduction', async ({ page }) => {
  await page.goto(KIT_PATH);
  const detail = page.locator('[data-part="product-detail"]');
  await expect(detail).toContainText('de R$ 36,50');
  await expect(detail).toContainText('R$ 32,90');
  await page.goto('/etiquetas');
  const kit = page.getByRole('main').getByRole('link', { name: KIT_CARD_NAME });
  await expect(kit).toContainText('R$ 36,50');
  await expect(kit).toContainText('R$ 32,90');
});

test('every former price is crossed out', async ({ page }) => {
  await page.goto('/etiquetas');
  const cards = page.locator('[data-part="school-label-link"]');
  await expect(cards.first()).toBeVisible();
  await expect(cards.locator('[data-strike]')).toHaveCount(await cards.count());
  await page.goto('/etiquetas/adesivo-de-vinil');
  const choices = page.getByRole('main').locator('[data-part="choice-price"]');
  const formerPrices = choices.locator('[data-strike]');
  await expect(choices.first()).toBeVisible();
  await expect(formerPrices).toHaveCount(await choices.count());
  await expect(formerPrices.first()).toHaveText('R$ 7,90');
});

test('the pages offer delivery in Aracaju and not in the whole country', async ({ page }) => {
  for (const path of ['/', '/etiquetas', KIT_PATH]) {
    await page.goto(path);
    await expect(page).not.toHaveTitle(/envio|brasil/iu);
    await expect(page.locator('body')).not.toContainText(/envio|correios|todo o brasil/iu);
    await expect(page.getByRole('contentinfo')).toContainText('Aracaju');
  }
});

test('the questions tell the payment and the delivery and a label does not ask', async ({
  page,
}) => {
  await page.goto('/');
  for (const [question, answer] of [
    [copy.text.faqPaymentQuestion, copy.text.faqPaymentAnswer],
    [copy.text.faqDeliveryQuestion, copy.text.faqDeliveryAnswer],
    [copy.text.faqPickupQuestion, pickupSentence()],
    [copy.text.faqProductionTimeQuestion, copy.text.faqProductionTimeDetail],
  ] as const) {
    const item = page.locator('[data-part="faq-item"]', { hasText: question });
    await item.locator('summary').click();
    await expect(item.locator('[data-part="faq-answer"] p')).toHaveText(answer.split('\n'));
    await expect(item.locator('[data-part="faq-answer"]')).toBeVisible();
  }
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="product-form"]').getByRole('radio')).toHaveCount(0);
});

test('a label opens the sizes without leaving the page @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const main = page.getByRole('main');
  const opener = main.getByRole('button', { name: copy.text.labelSizesLink });
  const dialog = page.getByRole('dialog', { name: copy.text.labelSizesLink });
  await expect(dialog).toBeHidden();
  await opener.click();
  await expect(dialog).toContainText('6x8 cm');
  await expect(page).toHaveURL(KIT_PATH);
  await dialog.getByRole('button', { name: copy.text.closeButton }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the sizes close with the keyboard and with a click outside', async ({ page }) => {
  await page.goto(KIT_PATH);
  const opener = page.getByRole('button', { name: copy.text.labelSizesLink });
  const dialog = page.getByRole('dialog', { name: copy.text.labelSizesLink });
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(EDGE_IN_PIXELS, EDGE_IN_PIXELS);
  await expect(dialog).toBeHidden();
});

test('only a sheet warns that its amounts are fixed', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa');
  const notice = page.locator('[data-part="sheet-notice"]');
  await expect(notice).toContainText('Não realizamos alterações no layout');
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="product-form"]')).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test('the mixed sheet offers both materials in the order', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa-mista');
  await expect(page.locator('[data-part="school-label-summary"]')).toContainText(
    '18 etiquetas no total',
  );
  const main = page.getByRole('main');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  const message = await quoteMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 23,50'));
  await expect(page.locator('[data-part="school-label-material"]')).toContainText(
    'Foto ilustrativa',
  );
});

test('the gift of the kits points at a keychain that swings', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const gift = page.locator('[data-part="label-gift"]');
  await expect(gift).toHaveText(copy.text.labelFactGift);
  for (const part of ['gift-arrow', 'gift-keychain']) {
    const moving = gift.locator(`[data-part="${part}"]`);
    await expect(moving).toHaveCSS('animation-play-state', 'running');
    await expect(moving).not.toHaveCSS('animation-name', 'none');
  }
});

for (const path of ['/', '/etiquetas']) {
  test(`every section title of ${path} takes a single line`, async ({ page }) => {
    await page.setViewportSize(narrowPhoneViewport);
    await page.goto(path);
    const titles = page.locator('[data-part="section-title"]');
    await expect(titles).not.toHaveCount(0);
    await expect.poll(() => wrappedTitles(titles)).toEqual([]);
  });
}

test('the picture of a label opens in full', async ({ page }) => {
  await page.goto(KIT_PATH);
  await page.getByRole('button', { name: copy.text.enlargePictureLabel }).click();
  const overlay = page.getByRole('dialog', { name: copy.text.enlargePictureLabel });
  await expect(overlay.getByRole('img')).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();
});

test('the price of a label comes at the top of the order card', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  const form = await boxOf(page.locator('[data-part="product-form"]'));
  expect(summary.x).toBe(form.x);
  expect(summary.y).toBeLessThan(form.y);
});

test('the navigation marks the page of the school labels', async ({ page }) => {
  await page.goto('/');
  const link = await reachableLink(page, copy.text.schoolLabelsNavigationLabel);
  await link.click();
  await expect(page).toHaveURL(/\/etiquetas$/u);
  await expect(page.locator('[data-part="site-navigation"] [aria-current="page"]')).toHaveText(
    copy.text.schoolLabelsNavigationLabel,
  );
});

test('the quote carries the details even with a kit in the cart', async ({ page }) => {
  await page.goto('/produtos/tubete');
  await addToCart(page);
  await openCart(page);
  await closeCart(page);
  await page.goto(KIT_PATH);
  await fillLabel(page);
  const message = await quoteMessage(page);
  for (const line of [
    productOrderWhatsApp(KIT_NAME),
    schoolLabelClass(CLASS_NAME),
    schoolLabelPrice('R$ 32,90'),
    schoolLabelTheme(THEME_NAME),
  ]) {
    expect(message).toContain(line);
  }
  expect(message).toContain(CHILD_NAME);
});

async function fillLabel(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await main.getByLabel(copy.text.fullNameLabel).fill(CHILD_NAME);
  await main.getByLabel(copy.text.schoolClassLabel, { exact: true }).fill(CLASS_NAME);
  await main.getByLabel(copy.text.schoolLabelThemeLabel, { exact: true }).fill(THEME_NAME);
}

async function quoteMessage(page: Page): Promise<string> {
  const link = page.getByRole('link', { name: copy.text.schoolLabelQuoteButton });
  const address = new URL((await link.getAttribute('href')) ?? '');
  return address.searchParams.get('text') ?? '';
}

function wrappedTitles(titles: Locator): Promise<(string | null)[]> {
  return titles.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const { lineHeight } = getComputedStyle(element);
      const { height } = element.getBoundingClientRect();
      const lineCount = Math.round(height / Number(lineHeight.replace('px', '')));
      return lineCount === 1 ? [] : [element.textContent];
    }),
  );
}
