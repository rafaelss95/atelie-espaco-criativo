import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  copy,
  labelOrderGreeting,
  schoolLabelClass,
  schoolLabelPrice,
  schoolLabelMaterial,
  schoolLabelQuantity,
  schoolLabelTheme,
} from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { pickupSentence } from '#source/shop';
import { boxOf } from '#tests/browser/helpers/boxes';
import { reachableLink } from '#tests/browser/helpers/navigation';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const CHILD_NAME = 'Helena';
const CLASS_NAME = 'Jardim';
const EDGE_IN_PIXELS = 2;
const KIT_NAME = 'Kit Básico';
const KIT_PATH = '/etiquetas/kit-basico';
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

test('an address that does not exist opens the home page', async ({ page }) => {
  for (const path of ['/404', '/catalogo', '/etiquetas', '/etiquetas/colecao-aluninhos']) {
    await page.goto(path);
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.text.schoolLabelsHeading);
  }
});

test('a tap on a label opens its own address', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: KIT_NAME }).click();
  await expect(page).toHaveURL(new RegExp(`${KIT_PATH}$`, 'u'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(KIT_NAME);
});

test('every label has a page of its own with its price', async ({ page }) => {
  await page.goto('/');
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

test('the order and the total of a sheet follow the chosen size and material', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa');
  const main = page.getByRole('main');
  const total = page.locator('[data-part="order-total"]');
  await expect(total).toContainText('R$ 15,00');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(total).toContainText('R$ 20,00');
  await main.getByRole('radio', { name: '20 etiquetas' }).check();
  await expect(total).toContainText('R$ 20,00');
  const message = await quoteMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 20,00'));
  expect(message).toContain(schoolLabelQuantity('20 unidades, tamanho M'));
});

test('the products follow the order of the shop', async ({ page }) => {
  await page.goto('/');
  const names = page.locator(
    '[data-part="school-label-link"]:not([aria-hidden="true"] > *) > strong',
  );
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
  const cards = page.locator('[data-part="school-label-link"]');
  const plain = cards.filter({ hasText: /Cartela avulsa(?! mista)/u });
  const mixed = cards.filter({ hasText: 'Cartela avulsa mista' });
  await expect(async () => {
    for (const part of ['label-original-price', 'label-price']) {
      const selector = `[data-part="${part}"]`;
      const plainBox = await boxOf(plain.locator(selector));
      const mixedBox = await boxOf(mixed.locator(selector));
      expect(Math.abs(plainBox.y - mixedBox.y)).toBeLessThan(EDGE_IN_PIXELS);
    }
  }).toPass();
});

test('the quantities of the two loose sheets stand at the same height', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-part="school-label-link"]');
  const plain = cards
    .filter({ hasText: /Cartela avulsa(?! mista)/u })
    .locator('[data-part="label-quantity"]');
  const mixed = cards
    .filter({ hasText: 'Cartela avulsa mista' })
    .locator('[data-part="label-quantity"]');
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
    'Na compra deste kit, você ganha um chaveirinho de brinde.',
  ];
  await expect(card).toContainText('53 etiquetas');
  for (const text of details) {
    await expect(card).not.toContainText(text);
  }
  await card.click();
  await expect(page.locator('[data-part="school-label-facts"]')).toContainText(
    '53 etiquetas no total',
  );
  const detail = page.locator('[data-part="label-detail"]');
  for (const text of details) {
    await expect(detail).toContainText(text);
  }
});

test('each kit shows an example picture and its material', async ({ page }) => {
  for (const [name, material] of [
    ['Kit Maternal', 'Todo em vinil lavável'],
    [KIT_NAME, 'Papel fotográfico gloss'],
  ] as const) {
    await page.goto('/');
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

test('a kit tells its material at the top, in the place of its description', async ({ page }) => {
  await page.goto(KIT_PATH);
  const summary = page.locator('[data-part="school-label-summary"]');
  await expect(summary).toContainText('Papel fotográfico gloss Ideal para itens não laváveis');
  await expect(summary.locator('[data-part="label-description"]')).toHaveCount(0);
  await expect(page.locator('[data-part="school-label-facts"]')).not.toContainText('Papel');
});

test('a label shows its price before and after the reduction', async ({ page }) => {
  await page.goto(KIT_PATH);
  const detail = page.locator('[data-part="label-detail"]');
  await expect(detail).toContainText('De R$ 36,50 por apenas');
  await expect(detail).toContainText('R$ 32,90');
  await page.goto('/');
  const kit = page.getByRole('main').getByRole('link', { name: KIT_NAME });
  await expect(kit).toContainText('De R$ 36,50 por apenas');
  await expect(kit).toContainText('R$ 32,90');
});

test('a former price shows once in a page', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-part="school-label-link"]');
  await expect(cards.first()).toBeVisible();
  await expect(cards.locator('[data-amount="former"]')).toHaveCount(await cards.count());
  await page.goto('/etiquetas/adesivo-de-vinil');
  const main = page.getByRole('main');
  const formerPrices = main.locator('[data-amount="former"]').filter({ visible: true });
  await expect(formerPrices).toHaveText(['R$ 7,90']);
  await expect(main.locator('[data-part="choice-face"]')).toHaveText([
    '2 unidades R$ 7,00',
    '5 unidades R$ 14,00',
  ]);
});

test('the pages offer delivery in Aracaju and not in the whole country', async ({ page }) => {
  for (const path of ['/', KIT_PATH]) {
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
    [copy.text.faqDeliveryQuestion, `${copy.text.faqDeliveryAnswer}\n${pickupSentence()}`],
    [copy.text.faqProductionTimeQuestion, copy.text.faqProductionTimeDetail],
  ] as const) {
    const item = page.locator('[data-part="faq-item"]', { hasText: question });
    await item.locator('summary').click();
    await expect(item.locator('[data-part="faq-answer"] p')).toHaveText(answer.split('\n'));
    await expect(item.locator('[data-part="faq-answer"]')).toBeVisible();
  }
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="label-form"]').getByRole('radio')).toHaveCount(0);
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
  await expect(notice.filter({ visible: true })).toContainText(
    'Não realizamos alterações no layout',
  );
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="label-form"]')).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test('a line separates the warning of a sheet from the approval of the art on a phone', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/etiquetas/cartela-avulsa');
  const notice = page.locator('[data-part="form-notice"]');
  await expect(notice).toBeVisible();
  await expect(notice.locator('[data-part="divider"]')).toBeVisible();
});

test('the mixed sheet offers both materials in the order', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa-mista');
  await expect(page.locator('[data-part="school-label-facts"]')).toContainText(
    '18 etiquetas no total',
  );
  const main = page.getByRole('main');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  const message = await quoteMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 20,00'));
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

test('every section title takes a single line', async ({ page }) => {
  await page.setViewportSize(narrowPhoneViewport);
  await page.goto('/');
  const titles = page.locator('[data-part="section-title"]');
  await expect(titles).not.toHaveCount(0);
  await expect.poll(() => wrappedTitles(titles)).toEqual([]);
});

test('the name of every label takes a single line at the top', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/etiquetas/${slug}`);
    const name = page.locator('[data-part="label-title"]');
    await expect(name).toBeVisible();
    await expect.poll(() => wrappedTitles(name)).toEqual([]);
  }
});

test('the picture of a label opens inside the screen and Escape closes it', async ({ page }) => {
  await page.goto(KIT_PATH);
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  const overlay = page.getByRole('dialog', { name: KIT_NAME });
  await expect(overlay.locator('[data-part="picture-frame"]')).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();
});

test('the name of a label comes at the top of the order card', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  const form = await boxOf(page.locator('[data-part="label-form"]'));
  expect(summary.x).toBeGreaterThanOrEqual(form.x);
  expect(summary.x + summary.width).toBeLessThanOrEqual(form.x + form.width);
  expect(summary.y).toBeLessThan(form.y);
});

test('the label page goes back to the kits of the home page', async ({ page }) => {
  await page.goto(KIT_PATH);
  const link = await reachableLink(page, copy.text.schoolLabelsNavigationLabel);
  await link.click();
  await expect(page).toHaveURL('/#kits');
  const kits = page.getByRole('region', { exact: true, name: copy.text.labelKitsPill });
  await expect(kits).toBeInViewport();
  await kits.getByRole('link', { name: KIT_NAME }).click();
  const detail = page.locator('[data-part="label-detail"]');
  await detail.getByRole('link', { exact: true, name: copy.text.homeLinkLabel }).click();
  await expect(page).toHaveURL('/');
  await expect(kits).toBeInViewport();
});

test('the quote carries the details of the form', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillLabel(page);
  const message = await quoteMessage(page);
  for (const line of [
    labelOrderGreeting(KIT_NAME),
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
  await main.getByLabel(copy.text.childNameLabel, { exact: true }).fill(CHILD_NAME);
  await main.getByLabel(copy.text.schoolClassLabel, { exact: true }).fill(CLASS_NAME);
  await main.getByLabel(copy.text.schoolLabelThemeLabel, { exact: true }).fill(THEME_NAME);
}

async function quoteMessage(page: Page): Promise<string> {
  const link = page.locator('[data-part="label-order-link"]');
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
