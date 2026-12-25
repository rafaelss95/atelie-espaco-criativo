import type { Locator, Page, ViewportSize } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import {
  copy,
  labelExtraPrice,
  labelOrderExtra,
  labelOrderTotal,
  schoolLabelPrice,
} from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxesOf, boxOf, centerOf, cursorAt, overlaps } from '#tests/browser/helpers/boxes';
import { contrastOf, partsThatEaseColor, styleOf } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';
import { orderMessage } from '#tests/browser/helpers/order-message';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const EXTRA_LINE = labelOrderExtra('Aluninho R$ 28,00');
const KIT_PATH = '/etiquetas/kit-basico';
const MIDDLE_IN_PIXELS = 2;
const PICTURE_COUNT = 2;
const PICTURE_ROOM_IN_PIXELS = 4;
const READABLE_CONTRAST = 4.5;
const RIGHT_SHARE = 0.75;
const STICKER_PATH = '/etiquetas/adesivo-de-vinil';
const labels = await activeSchoolLabels();

test('every label offers the extra and leaves it out at first', async ({ page }) => {
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expect(extraOf(page)).not.toBeChecked();
  }
});

test('an order without the extra has no line for it', async ({ page }) => {
  await page.goto(KIT_PATH);
  await expect.poll(() => orderMessage(page)).toContain(schoolLabelPrice('R$ 32,90'));
  expect(await orderMessage(page)).not.toContain('Adicional');
  expect(await orderMessage(page)).not.toContain('Total');
});

test('the extra adds its price to the total and keeps the prices of the item @safari', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  await expect(totalOf(page)).toHaveText('R$ 32,90');
  await extraOf(page).check();
  await expect(totalOf(page)).toHaveText('R$ 60,90');
  const summary = page.locator('[data-part="school-label-summary"]');
  await expect(summary).toContainText('De R$ 36,50 por apenas');
  await expect(summary).toContainText('R$ 32,90');
});

test('the order carries the extra and the total @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  await extraOf(page).check();
  await expect.poll(() => orderMessage(page)).toContain(EXTRA_LINE);
  const message = await orderMessage(page);
  expect(message).toContain(schoolLabelPrice('R$ 32,90'));
  expect(message).toContain(labelOrderTotal('R$ 60,90'));
});

test('the total follows another amount with the extra', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  await page.getByRole('radio', { name: '5 unidades' }).check();
  await expect(totalOf(page)).toHaveText('R$ 42,00');
  await expect.poll(() => orderMessage(page)).toContain(labelOrderTotal('R$ 42,00'));
});

test('the total goes back when the extra leaves', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  await expect(totalOf(page)).toHaveText('R$ 35,00');
  await extraOf(page).uncheck();
  await expect(totalOf(page)).toHaveText('R$ 7,00');
  await expect.poll(() => orderMessage(page)).not.toContain(EXTRA_LINE);
});

test('a tap changes the colors of the extra at once, so no text fades @touch', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  const moving = await movingProperties(page.locator('[data-part="label-extra"]'));
  expect(moving.filter((property) => property.includes('color'))).toEqual([]);
});

test('only the price of the extra eases its color under the mouse @mouse', async ({ page }) => {
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  expect(await partsThatEaseColor(card)).toEqual(['label-extra-price']);
});

test('a tap leaves no film of the browser over the extra', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect(extraOf(page)).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
});

test('the parts of the extra that move have a layer before the tap, so nothing flickers', async ({
  page,
}) => {
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  await card.scrollIntoViewIfNeeded();
  await settle(page.getByRole('main'));
  await card.hover();
  await page.mouse.down();
  await expect
    .poll(() => card.evaluate(movesIn))
    .toContainEqual({ hasLayer: true, property: 'transform' });
  expect(await card.evaluate(movesIn)).not.toContainEqual(
    expect.objectContaining({ hasLayer: false }),
  );
  await page.mouse.up();
  await expect(extraOf(page)).toBeChecked();
  expect(await card.evaluate(movesIn)).not.toContainEqual(
    expect.objectContaining({ hasLayer: false }),
  );
  for (const picture of await card.locator('img').all()) {
    await expect(picture).toHaveAttribute('decoding', 'sync');
  }
});

test('the box pops when the extra is picked @safari', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  await expect(page.locator('[data-part="label-extra-box"]')).toHaveCSS(
    'animation-name',
    'label-extra-pop',
  );
});

test('the children lean and the extra takes half of its strong pink under the mouse @mouse', async ({
  page,
}) => {
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  await card.scrollIntoViewIfNeeded();
  await settle(page.getByRole('main'));
  const child = childrenOf(card).first();
  const atRest = await styleOf(child, 'transform');
  expect(await strongPinkOf(card)).toBe('0');
  await card.hover();
  await settle(card);
  expect(await styleOf(child, 'transform')).not.toBe(atRest);
  expect(await strongPinkOf(card)).toBe('0.5');
  expect(await hasRing(card)).toBe(false);
});

test('the extra takes its whole strong pink with no ring once it is picked', async ({ page }) => {
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  await page.getByLabel(copy.text.childNameLabel, { exact: true }).pressSequentially('Helena');
  await card.click();
  await settle(card);
  await expect(extraOf(page)).toBeChecked();
  expect(await strongPinkOf(card)).toBe('1');
  expect(await hasRing(card)).toBe(false);
});

test('the keyboard draws a ring around the extra it picks', async ({ page }) => {
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  await extraOf(page).press('Space');
  await settle(card);
  await expect(extraOf(page)).toBeChecked();
  expect(await hasRing(card)).toBe(true);
});

test('the extra stays still for a person who asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(STICKER_PATH);
  const card = page.locator('[data-part="label-extra"]');
  await extraOf(page).check();
  expect(await card.evaluate(movesIn)).toEqual([]);
  await expect(childrenOf(card).first()).toHaveCSS('transform', 'none');
});

test('the extra says its name, its price, and what it is', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect(extraOf(page)).toHaveAccessibleName(
    `${copy.text.labelExtraAdd} ${labelExtraPrice('R$ 28,00')}`,
  );
  await expect(extraOf(page)).toHaveAccessibleDescription(copy.text.labelExtraDetail);
});

for (const viewport of [phoneViewport, narrowPhoneViewport]) {
  test(`the name, the price, and the box of the extra share one line at ${String(
    viewport.width,
  )} pixels @safari @no-tablet`, async ({ page }) => {
    const extra = await openExtra(page, viewport);
    const card = await boxOf(extra);
    const name = await boxOf(extra.getByText(copy.text.labelExtraAdd));
    const price = await boxOf(extra.getByText(labelExtraPrice('R$ 28,00')));
    const box = await boxOf(extra.locator('[data-part="label-extra-box"]'));
    expect(name.x + name.width).toBeLessThan(price.x);
    expect(price.x + price.width).toBeLessThan(box.x);
    expect(box.x + box.width).toBeLessThan(card.x + card.width);
    for (const part of [name, price]) {
      expect(Math.abs(centerOf(part).top - centerOf(box).top)).toBeLessThan(MIDDLE_IN_PIXELS);
    }
  });
}

for (const viewport of [tabletViewport, phoneViewport]) {
  test(`the extra crosses the card of the item above the total at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const extra = await openExtra(page, viewport);
    const band = await boxOf(extra);
    const card = await boxOf(page.locator('[data-part="label-card"]'));
    const total = await boxOf(page.locator('[data-part="order-total"]'));
    expect([band.x, band.width]).toEqual([card.x, card.width]);
    expect(total.y).toBeCloseTo(band.y + band.height, 0);
    await expect(extra).toHaveCSS('border-radius', '0px');
  });
}

test('the labels of the extra run from edge to edge on a phone @no-tablet', async ({ page }) => {
  const extra = await openExtra(page, phoneViewport);
  const card = await boxOf(extra);
  const labelsBox = await boxOf(extra.getByRole('img'));
  expect([labelsBox.x, labelsBox.width]).toEqual([card.x, card.width]);
  expect(labelsBox.y + labelsBox.height).toBeCloseTo(card.y + card.height, 0);
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport]) {
  test(`the children of the extra stay off its words at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const extra = await openExtra(page, viewport);
    const card = await boxOf(extra);
    const children = await boxesOf(childrenOf(extra));
    expect(children).toHaveLength(PICTURE_COUNT);
    for (const words of [
      copy.text.labelExtraAdd,
      labelExtraPrice('R$ 28,00'),
      copy.text.labelExtraDetail,
    ]) {
      const text = await boxOf(extra.getByText(words));
      for (const child of children) {
        expect(overlaps(child, text), words).toBe(false);
        expect(child.y).toBeGreaterThan(card.y);
      }
    }
  });

  test(`the box of the extra stays on its right at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const extra = await openExtra(page, viewport);
    const card = await boxOf(extra);
    const box = await boxOf(extra.locator('[data-part="label-extra-box"]'));
    expect(centerOf(box).left).toBeGreaterThan(card.x + card.width * RIGHT_SHARE);
  });
}

test('the pointer shows that the whole extra can be clicked @no-tablet', async ({ page }) => {
  const extra = await openExtra(page, desktopViewport);
  await extra.scrollIntoViewIfNeeded();
  for (const part of [
    extra,
    extra.getByText(copy.text.labelExtraAdd),
    extra.locator('[data-part="label-extra-box"]'),
  ]) {
    const box = await boxOf(part);
    expect(await cursorAt(page, centerOf(box))).toBe('pointer');
  }
});

test('the home page shows the extra with nothing to click', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: copy.text.labelExtraHeading });
  await expect(section).toContainText('+ R$ 28,00 em qualquer item');
  await expect(section.locator('a, button, input, [tabindex]')).toHaveCount(0);
});

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the words of the home call sit in the middle of its card at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    const call = await openCall(page, viewport);
    const { left: middle } = centerOf(await boxOf(call));
    for (const text of await call.locator('p').evaluateAll(textBoxes)) {
      expect(Math.abs(centerOf(text).left - middle)).toBeLessThan(MIDDLE_IN_PIXELS);
    }
  });

  test(`the pictures of the home call keep one distance from its sides at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    const call = await openCall(page, viewport);
    const card = await boxOf(call);
    const [first, last] = await boxesOf(call.locator('img'));
    const left = (first?.x ?? 0) - card.x;
    const right = card.x + card.width - (last?.x ?? 0) - (last?.width ?? 0);
    expect(left).toBeGreaterThan(PICTURE_ROOM_IN_PIXELS);
    expect(Math.abs(left - right)).toBeLessThan(MIDDLE_IN_PIXELS);
  });
}

for (const theme of Object.values(ThemeName)) {
  test(`the chosen extra is readable in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await saveTheme(page, theme);
    await page.goto(STICKER_PATH);
    await extraOf(page).check();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-part="label-extra"]')
      .analyze();
    expect(violations).toEqual([]);
    const strongPink = await tokenColor(page, '--color-surface-rose-strong');
    for (const text of [
      copy.text.labelExtraAdd,
      copy.text.labelExtraDetail,
      labelExtraPrice('R$ 28,00'),
    ]) {
      const color = await styleOf(
        page.locator('[data-part="label-extra"]').getByText(text, { exact: true }),
        'color',
      );
      expect(contrastOf(color, strongPink)).toBeGreaterThan(READABLE_CONTRAST);
    }
  });
}

function childrenOf(card: Locator): Locator {
  return card.locator('[data-part="school-child"]');
}

async function openCall(page: Page, viewport: ViewportSize): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto('/');
  const call = page.locator('[data-part="label-extra-call"]');
  await expect(call.locator('img')).toHaveCount(PICTURE_COUNT);
  return call;
}

async function openExtra(page: Page, viewport: ViewportSize): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto(KIT_PATH);
  return page.locator('[data-part="label-extra"]');
}

function extraOf(page: Page): Locator {
  return page.getByRole('checkbox', { name: copy.text.labelExtraAdd });
}

function hasRing(card: Locator): Promise<boolean> {
  return card.evaluate((element) => getComputedStyle(element, '::after').content !== 'none');
}

function movesIn(card: Element): Move[] {
  return card.getAnimations({ subtree: true }).flatMap(({ effect }) => {
    if (!(effect instanceof KeyframeEffect) || effect.target == null) {
      return [];
    }
    const { willChange } = getComputedStyle(effect.target, effect.pseudoElement);
    return ['opacity', 'transform'].flatMap((property) =>
      effect.getKeyframes().some((frame) => property in frame)
        ? [{ hasLayer: willChange.includes(property), property }]
        : [],
    );
  });
}

function movingProperties(part: Locator): Promise<string[]> {
  return part.evaluate((element) =>
    element
      .getAnimations({ subtree: true })
      .flatMap((animation) =>
        animation instanceof CSSTransition ? [animation.transitionProperty] : [],
      ),
  );
}

function strongPinkOf(card: Locator): Promise<string> {
  return card.evaluate((element) => getComputedStyle(element, '::before').opacity);
}

function textBoxes(texts: ReadonlyArray<Element>): Box[] {
  return texts.map((text) => {
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect();
  });
}

function totalOf(page: Page): Locator {
  return page.locator('[data-part="order-total"] [data-part="chosen-total"]');
}

type Move = { hasLayer: boolean; property: string };
