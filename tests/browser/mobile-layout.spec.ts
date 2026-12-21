import { test, expect } from '@playwright/test';

const CART_CENTER_TOLERANCE_IN_PIXELS = 4;
const CENTER_DIVISOR = 2;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const FOOTER_TAGLINE = 'Transformamos festas em memórias inesquecíveis';
const FOOTER_VISIBLE_RATIO = 0.45;
const HEADER_CENTER_TOLERANCE_IN_PIXELS = 2;
const HEADER_HEIGHT_LIMIT_IN_PIXELS = 80;
const IGNORED_BOX_IN_PIXELS = 24;
const OPEN_CART_LABEL = 'Abrir carrinho';
const PHONE_WIDTH_LIMIT_IN_PIXELS = 430;
const SCROLL_END_RATIO = 0.28;
const SCROLL_START_RATIO = 0.82;
const THEME_SWITCH_NAME = /^Mudar para modo (claro|escuro)$/u;
const TOUCH_TARGET_IN_PIXELS = 44;
const VISIBLE_BOX_MINIMUM_IN_PIXELS = 2;
const pages = [
  ['/', 'home'],
  ['/catalogo', 'catalog'],
  ['/produtos/kit-sacolinhas-meninas', 'product'],
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*.mp4', (route) => route.abort());
});

function overlaps(left, right) {
  const width = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
  const height = Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y);
  return width > VISIBLE_BOX_MINIMUM_IN_PIXELS && height > VISIBLE_BOX_MINIMUM_IN_PIXELS;
}

async function visibleBoxes(locator) {
  const count = await locator.count();
  const boxes = [];
  for (let index = 0; index < count; index += 1) {
    const item = locator.nth(index);
    if (!(await item.isVisible())) {
      continue;
    }
    const box = await item.boundingBox();
    if (box && box.width > 1 && box.height > 1) {
      boxes.push(box);
    }
  }
  return boxes;
}

async function horizontalOverflow(page) {
  return page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
}

async function emptyHeaderBoxes(page) {
  return page.evaluate((ignoredBoxInPixels) => {
    const header = document.querySelector('header');
    if (!header) {
      return ['missing header'];
    }
    const problems = [];
    for (const element of header.querySelectorAll('*')) {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }
      const box = element.getBoundingClientRect();
      if (box.width < ignoredBoxInPixels || box.height < ignoredBoxInPixels) {
        continue;
      }
      if (element.getAttribute('aria-hidden') === 'true') {
        continue;
      }
      const text = (element.innerText || '').trim();
      const name = element.getAttribute('aria-label') || '';
      const media = element.matches('svg, img') || Boolean(element.querySelector('svg, img'));
      if (!text && !name && !media && element.children.length === 0) {
        problems.push(element.tagName);
      }
    }
    return problems;
  }, IGNORED_BOX_IN_PIXELS);
}

async function themePaint(page) {
  return page.getByRole('switch', { name: /modo/iu }).evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      background: style.backgroundColor,
      border: style.borderTopWidth,
      shadow: style.boxShadow,
    };
  });
}

test('a narrow page stays inside the screen @mobile-layout', async ({ page }) => {
  for (const [url] of pages) {
    await page.goto(url);
    expect(await horizontalOverflow(page), url).toBeLessThanOrEqual(1);
  }
  await page.goto('/404.html');
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test('the header controls stay apart and large enough to tap @mobile-layout', async ({ page }) => {
  const narrow = page.viewportSize().width <= PHONE_WIDTH_LIMIT_IN_PIXELS;
  for (const [url] of pages) {
    await page.goto(url);
    const header = page.getByRole('banner');
    const boxes = [
      ...(await visibleBoxes(header.getByRole('link'))),
      ...(await visibleBoxes(header.getByRole('button'))),
      ...(await visibleBoxes(header.getByRole('switch'))),
    ];
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        expect(overlaps(boxes[left], boxes[right]), url).toBe(false);
      }
    }
    await expect(header.getByRole('link', { name: /Ateliê Espaço Criativo/ })).toBeVisible();
    expect(await emptyHeaderBoxes(page), url).toEqual([]);
    if (!narrow) {
      continue;
    }
    const targets = [
      ...boxes,
      ...(await visibleBoxes(page.getByRole('link', { name: 'Ver catálogo' }))),
      ...(await visibleBoxes(page.getByRole('link', { name: 'Falar conosco no WhatsApp' }))),
      ...(await visibleBoxes(page.getByRole('button', { exact: true, name: 'Carrinho' }))),
    ];
    for (const box of targets) {
      expect(box.width, url).toBeGreaterThanOrEqual(TOUCH_TARGET_IN_PIXELS);
      expect(box.height, url).toBeGreaterThanOrEqual(TOUCH_TARGET_IN_PIXELS);
    }
  }
});

async function floatingBoxes(page) {
  return page.evaluate((visibleMinimumInPixels) => {
    const boxes = [];
    for (const node of document.querySelectorAll('a, button')) {
      const style = getComputedStyle(node);
      const fixed =
        style.position === 'fixed' ||
        (node.closest('.float-navigation') != null &&
          getComputedStyle(node.closest('.float-navigation')).position === 'fixed');
      if (!fixed || style.display === 'none' || style.visibility === 'hidden') {
        continue;
      }
      if (node.hidden) {
        continue;
      }
      const box = node.getBoundingClientRect();
      if (
        box.width < visibleMinimumInPixels ||
        box.height < visibleMinimumInPixels ||
        box.bottom < 0 ||
        box.top > window.innerHeight
      ) {
        continue;
      }
      boxes.push({
        height: box.height,
        name: node.getAttribute('aria-label') || '',
        width: box.width,
        x: box.x,
        y: box.y,
      });
    }
    return boxes;
  }, VISIBLE_BOX_MINIMUM_IN_PIXELS);
}

async function expectFloatingCart(page) {
  const boxes = await floatingBoxes(page);
  const cart = boxes.find((box) => box.name === 'Carrinho');
  const view = page.viewportSize();
  expect(cart).toBeTruthy();
  expect(
    Math.abs(cart.y + cart.height / CENTER_DIVISOR - view.height / CENTER_DIVISOR),
  ).toBeLessThanOrEqual(CART_CENTER_TOLERANCE_IN_PIXELS);
  for (let left = 0; left < boxes.length; left += 1) {
    for (let right = left + 1; right < boxes.length; right += 1) {
      expect(overlaps(boxes[left], boxes[right])).toBe(false);
    }
  }
}

test('the floating cart stays centered and clear of the other controls @mobile-layout', async ({
  page,
}) => {
  await page.goto('/');
  await expectFloatingCart(page);
  await page
    .getByRole('heading', { name: 'Tudo o que você precisa saber antes de pedir' })
    .scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Voltar ao topo' })).toBeVisible();
  await expectFloatingCart(page);
});

test('the phone header keeps four controls on one line @mobile-layout', async ({ page }) => {
  test.skip(page.viewportSize().width > PHONE_WIDTH_LIMIT_IN_PIXELS, 'phone widths');
  const names = [
    ['button', 'Abrir menu'],
    ['button', 'Abrir carrinho'],
    ['switch', THEME_SWITCH_NAME],
    ['link', 'Shopee'],
  ];
  for (const [url] of pages) {
    await page.goto(url);
    const header = page.getByRole('banner');
    const bar = await header.boundingBox();
    expect(bar.height, url).toBeLessThanOrEqual(HEADER_HEIGHT_LIMIT_IN_PIXELS);
    const controls = [];
    for (const [role, name] of names) {
      const control = header.getByRole(role, { exact: true, name });
      await expect(control, url).toBeVisible();
      controls.push(await control.boundingBox());
    }
    const center = controls[0].y + controls[0].height / CENTER_DIVISOR;
    for (const control of controls) {
      expect(
        Math.abs(control.y + control.height / CENTER_DIVISOR - center),
        url,
      ).toBeLessThanOrEqual(HEADER_CENTER_TOLERANCE_IN_PIXELS);
      expect(control.x, url).toBeGreaterThanOrEqual(bar.x - 1);
      expect(control.x + control.width, url).toBeLessThanOrEqual(bar.x + bar.width + 1);
    }
    for (let index = 1; index < controls.length; index += 1) {
      expect(controls[index].x, url).toBeGreaterThan(controls[index - 1].x);
      expect(overlaps(controls[index - 1], controls[index]), url).toBe(false);
    }
    const brand = await header.getByRole('link', { name: 'Ateliê Espaço Criativo' }).boundingBox();
    for (const control of controls) {
      expect(overlaps(brand, control), url).toBe(false);
    }
    expect(await horizontalOverflow(page), url).toBeLessThanOrEqual(1);
  }
});

test('floating controls stay clear of the footer @mobile-layout', async ({ page }) => {
  test.skip(page.viewportSize().width > PHONE_WIDTH_LIMIT_IN_PIXELS, 'phone widths');
  await page.goto('/');
  const lastQuestion = page.locator('summary', { hasText: 'E se a festa for cancelada?' });
  await lastQuestion.scrollIntoViewIfNeeded();
  await lastQuestion.focus();
  await page.keyboard.press('End');
  const view = page.viewportSize();
  await page.mouse.move(view.width / CENTER_DIVISOR, view.height * SCROLL_START_RATIO);
  await page.mouse.down();
  await page.mouse.move(view.width / CENTER_DIVISOR, view.height * SCROLL_END_RATIO, { steps: 8 });
  await page.mouse.up();
  const footer = page.getByRole('contentinfo');
  const slogan = footer.getByText(FOOTER_TAGLINE, { exact: true });
  const sloganBox = await slogan.boundingBox();
  expect(sloganBox.y).toBeLessThan(view.height);
  expect(sloganBox.y + sloganBox.height).toBeGreaterThan(view.height * FOOTER_VISIBLE_RATIO);
  const content = [
    ...(await visibleBoxes(footer.getByRole('link'))),
    ...(await visibleBoxes(footer.getByRole('paragraph'))),
  ];
  const floats = await floatingBoxes(page);
  expect(floats.length).toBeGreaterThan(0);
  for (const float of floats) {
    for (const block of content) {
      expect(overlaps(float, block)).toBe(false);
    }
  }
});

test('a tap keeps a floating control the same width @mobile-layout', async ({ page }) => {
  test.skip(page.viewportSize().width > PHONE_WIDTH_LIMIT_IN_PIXELS, 'phone widths');
  await page.goto('/');
  const whatsapp = page.getByRole('link', { name: 'Falar conosco no WhatsApp' });
  const before = await whatsapp.boundingBox();
  const popupPromise = page.waitForEvent('popup', { timeout: 4000 }).catch(() => null);
  await whatsapp.tap();
  const popup = await popupPromise;
  if (popup) {
    await popup.close();
  }
  const after = await whatsapp.boundingBox();
  expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(1);
  await page
    .getByRole('heading', { name: 'Tudo o que você precisa saber antes de pedir' })
    .scrollIntoViewIfNeeded();
  const top = page.getByRole('button', { name: 'Voltar ao topo' });
  await expect(top).toBeVisible();
  const topBefore = await top.boundingBox();
  await top.hover();
  const topHover = await top.boundingBox();
  expect(Math.abs(topHover.width - topBefore.width)).toBeLessThanOrEqual(1);
  await top.tap();
  await expect(top).toBeHidden();
});

test('the floating WhatsApp icon stays centered on phone widths @mobile-layout', async ({
  page,
}) => {
  test.skip(page.viewportSize().width > PHONE_WIDTH_LIMIT_IN_PIXELS, 'phone widths');
  await page.goto('/');
  const whatsapp = page.getByRole('link', { name: 'Pedir no WhatsApp' }).last();
  const buttonBox = await whatsapp.boundingBox();
  await expect(whatsapp.getByText('Pedir no WhatsApp', { exact: true })).toHaveCSS('opacity', '1');
  await whatsapp.evaluate((link) =>
    Promise.all(link.getAnimations({ subtree: true }).map((animation) => animation.finished)),
  );
  const iconBox = await whatsapp.locator('svg').boundingBox();
  const buttonCenter = buttonBox.x + buttonBox.width / CENTER_DIVISOR;
  const iconCenter = iconBox.x + iconBox.width / CENTER_DIVISOR;
  expect(Math.abs(iconCenter - buttonCenter)).toBeLessThanOrEqual(
    HEADER_CENTER_TOLERANCE_IN_PIXELS,
  );
});

test('the floating WhatsApp icon stays beside its label on hover @mobile-layout', async ({
  page,
}) => {
  test.skip(page.viewportSize().width <= PHONE_WIDTH_LIMIT_IN_PIXELS, 'fine pointers');
  await page.goto('/');
  const whatsapp = page.getByRole('link', { name: 'Pedir no WhatsApp' }).last();
  await whatsapp.hover();
  const buttonBox = await whatsapp.boundingBox();
  await expect(whatsapp.getByText('Pedir no WhatsApp', { exact: true })).toHaveCSS('opacity', '1');
  await whatsapp.evaluate((link) =>
    Promise.all(link.getAnimations({ subtree: true }).map((animation) => animation.finished)),
  );
  const iconBox = await whatsapp.locator('svg').boundingBox();
  const labelBox = await whatsapp.getByText('Pedir no WhatsApp', { exact: true }).boundingBox();
  expect(iconBox.x).toBeGreaterThanOrEqual(buttonBox.x);
  expect(iconBox.x + iconBox.width).toBeLessThan(labelBox.x);
});

test('the theme switch has no extra box @mobile-layout', async ({ page }) => {
  await page.goto('/');
  const paint = await themePaint(page);
  expect(paint.background).toBe('rgba(0, 0, 0, 0)');
  expect(paint.border).toBe('0px');
  expect(paint.shadow).toBe('none');
  await expect(page.getByRole('switch', { name: THEME_SWITCH_NAME })).toBeVisible();
});

test('the home, the catalog, and a product match the saved picture @mobile-layout', async ({
  page,
}, information) => {
  const project = information.project.name;
  test.skip(project !== 'desktop-light' && project !== 'phone-webkit-430', 'one picture per size');
  for (const [url, name] of pages) {
    await page.goto(url);
    await expect(page).toHaveScreenshot(`${name}.png`);
  }
});
