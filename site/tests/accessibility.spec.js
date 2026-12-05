const { AxeBuilder } = require("@axe-core/playwright");
const ACCESSIBILITY_SLOW_SPEC_TIMEOUT_IN_MILLISECONDS = 60_000;
const TOOLTIP_EDGE_INSET_IN_PIXELS = 4;
const TOOLTIP_POINTER_CENTER_FRACTION = 0.5;
const TOOLTIP_SAMPLE_STEP_IN_PIXELS = 6;
const { expect, test } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
require("tsx/cjs/api").register();
const sourceRoot = path.join(__dirname, "..", "..");
const { isHtmlFile } = require(path.join(sourceRoot, "source/checks/file-kinds.ts"));
const root = path.join(sourceRoot, "dist");

function selected(information) {
  const name = information.project.name;
  test.skip(name !== "desktop-light" && name !== "mobile-light", "two viewports");
}

function pageList() {
  const products = fs
    .readdirSync(path.join(root, "produtos"))
    .filter((name) => isHtmlFile(name))
    .map((name) => `/produtos/${name}`);
  return ["/", "/catalogo.html", "/404.html", ...products];
}

async function unexplained(page) {
  const controls = page.getByRole("button").or(page.getByRole("link"));
  const count = await controls.count();
  const missing = [];
  for (let index = 0; index < count; index += 1) {
    const control = controls.nth(index);
    if (!(await control.isVisible())) {
      continue;
    }
    if (!(await control.isDisabled())) {
      continue;
    }
    const describedBy = await control.getAttribute("aria-describedby");
    const visibleText = await control.innerText();
    const label = visibleText.replace(/\s+/g, " ").trim();
    if (describedBy == null || describedBy.length === 0) {
      missing.push(label);
      continue;
    }
    const tips = page.getByRole("tooltip");
    const tipCount = await tips.count();
    let hasFound = false;
    for (let tipIndex = 0; tipIndex < tipCount; tipIndex += 1) {
      const tip = tips.nth(tipIndex);
      const tipId = await tip.getAttribute("id");
      const tipText = (await tip.textContent()) ?? "";
      if (tipId === describedBy && tipText.trim().length > 0) {
        hasFound = true;
      }
    }
    if (!hasFound) {
      missing.push(label);
    }
  }
  return missing;
}

async function pointedCursor(button) {
  await button.scrollIntoViewIfNeeded();
  const box = await button.boundingBox();
  if (box == null) {
    return "auto";
  }
  const x = box.x + box.width * TOOLTIP_POINTER_CENTER_FRACTION;
  const y = box.y + box.height * TOOLTIP_POINTER_CENTER_FRACTION;
  await button.page().mouse.move(x, y);
  return button.page().evaluate(
    (point) => {
      const hit = document.elementFromPoint(point.x, point.y);
      if (hit == null) {
        return "auto";
      }
      return getComputedStyle(hit).cursor;
    },
    { x, y },
  );
}

async function settleMotion(page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => {
      const timing = animation.effect && animation.effect.getTiming();
      const iterations = timing ? timing.iterations : 1;
      return animation.playState !== "running" || iterations === Infinity;
    }),
  );
}

async function openCart(page) {
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (await dialog.isVisible()) {
    return;
  }
  const opener = page.getByRole("button", { name: "Abrir carrinho" });
  if (await opener.first().isVisible()) {
    await opener.first().click();
    return;
  }
  const named = page.getByRole("button", { exact: true, name: "Carrinho" });
  if (await named.isVisible()) {
    await named.click();
  }
}

test("every disabled button computes cursor not-allowed", async ({ page }, information) => {
  selected(information);
  test.skip(information.project.name !== "desktop-light", "pointer cursor");
  const pages = ["/", "/catalogo.html", "/produtos/tubete.html"];
  for (const url of pages) {
    await page.goto(url);
    await settleMotion(page);
    const buttons = page.getByRole("button");
    const count = await buttons.count();
    const wrong = [];
    for (let index = 0; index < count; index += 1) {
      const button = buttons.nth(index);
      if (!(await button.isVisible()) || !(await button.isDisabled())) {
        continue;
      }
      const visibleText = await button.innerText();
      const label = visibleText.replace(/\s+/g, " ").trim();
      const cursor = await pointedCursor(button);
      if (cursor !== "not-allowed") {
        wrong.push(`${label} ${cursor}`);
      }
    }
    expect(wrong, url).toEqual([]);
  }
  await page.goto("/");
  for (const name of ["Desfazer", "Limpar tudo", "Baixar imagem"]) {
    const button = page.getByRole("button", { name }).first();
    await expect(button).toBeDisabled();
    expect(await pointedCursor(button), name).toBe("not-allowed");
  }
});

test("every disabled control has a description in each page state", async ({
  page,
}, information) => {
  test.setTimeout(ACCESSIBILITY_SLOW_SPEC_TIMEOUT_IN_MILLISECONDS);
  selected(information);
  for (const url of pageList()) {
    await page.goto(url);
    await settleMotion(page);
    expect(await unexplained(page), url).toEqual([]);
    if (url === "/404.html") {
      continue;
    }
    await openCart(page);
    expect(await unexplained(page), `${url} cart`).toEqual([]);
    await page.keyboard.press("Escape");
  }
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) {
    await menu.click();
    expect(await unexplained(page), "menu").toEqual([]);
  }
  await page.getByText("Como faço o pedido?", { exact: true }).click();
  expect(await unexplained(page), "faq").toEqual([]);
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await buy.click();
  await expect(page.getByRole("button", { name: "Abrir carrinho" }).first()).toContainText("1");
  await openCart(page);
  await page
    .getByRole("dialog", { name: "Carrinho" })
    .getByRole("button", { name: "Esvaziar" })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "Carrinho limpo" })).toBeVisible();
  expect(await unexplained(page), "toast").toEqual([]);
});

test("a disabled control explains itself on hover, keyboard focus, and touch", async ({
  page,
}, information) => {
  selected(information);
  const project = information.project.name;
  if (project === "mobile-light") {
    await page.goto("/produtos/tubete.html");
    const apply = page.getByRole("button", { name: "Aplicar" }).first();
    await apply.scrollIntoViewIfNeeded();
    const box = await apply.boundingBox();
    await page.touchscreen.tap(
      box.x + box.width * TOOLTIP_POINTER_CENTER_FRACTION,
      box.y + box.height * TOOLTIP_POINTER_CENTER_FRACTION,
    );
    const tip = page.getByRole("tooltip", { name: "Digite o cupom para aplicar." });
    await expect(tip).toBeVisible();
    const tipBox = await tip.boundingBox();
    const view = page.viewportSize();
    expect(tipBox.x).toBeGreaterThanOrEqual(0);
    expect(tipBox.y).toBeGreaterThanOrEqual(0);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(view.width);
    expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(view.height);
    return;
  }
  await page.goto("/");
  const undo = page.getByRole("button", { name: "Desfazer" }).first();
  expect(await pointedCursor(undo), "Desfazer").toBe("not-allowed");
  await undo.hover();
  const tip = page.getByRole("tooltip", {
    name: "O quadro está vazio, então não há o que desfazer.",
  });
  await expect(tip).toBeVisible();
  const box = await undo.boundingBox();
  const tipBox = await tip.boundingBox();
  const view = page.viewportSize();
  expect(tipBox.x).toBeGreaterThanOrEqual(0);
  expect(tipBox.y).toBeGreaterThanOrEqual(0);
  expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(view.width);
  expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(view.height);
  let flips = 0;
  let isVisible = true;
  for (
    let x = Math.floor(box.x + TOOLTIP_EDGE_INSET_IN_PIXELS);
    x < box.x + box.width - TOOLTIP_EDGE_INSET_IN_PIXELS;
    x += TOOLTIP_SAMPLE_STEP_IN_PIXELS
  ) {
    await page.mouse.move(x, box.y + box.height * TOOLTIP_POINTER_CENTER_FRACTION);
    const now = await tip.isVisible();
    if (now !== isVisible) {
      flips += 1;
      isVisible = now;
    }
  }
  expect(flips).toBeLessThanOrEqual(1);
  await page.goto("/produtos/tubete.html");
  const postal = page.getByLabel("CEP").first();
  await postal.scrollIntoViewIfNeeded();
  await postal.focus();
  await page.keyboard.press("Tab");
  const calculate = page.getByRole("button", { name: "Calcular frete" }).first();
  await expect(calculate).toBeFocused();
  const freightTip = page.getByRole("tooltip", {
    name: "Digite o CEP com 8 números para calcular.",
  });
  await expect(freightTip).toBeVisible();
  const freightBox = await freightTip.boundingBox();
  expect(freightBox.x).toBeGreaterThanOrEqual(0);
  expect(freightBox.x + freightBox.width).toBeLessThanOrEqual(page.viewportSize().width);
});

test("axe reports no violations on pages and open states", async ({ page }, information) => {
  test.setTimeout(ACCESSIBILITY_SLOW_SPEC_TIMEOUT_IN_MILLISECONDS);
  selected(information);
  for (const url of pageList()) {
    await page.goto(url);
    await settleMotion(page);
    const rested = await new AxeBuilder({ page }).analyze();
    expect(rested.violations, violationText(url, rested)).toEqual([]);
  }
  await page.goto("/");
  await openCart(page);
  await settleMotion(page);
  const cart = await new AxeBuilder({ page }).analyze();
  expect(cart.violations, violationText("cart", cart)).toEqual([]);
  await page.keyboard.press("Escape");
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) {
    await menu.click();
    const opened = await new AxeBuilder({ page }).analyze();
    expect(opened.violations, violationText("menu", opened)).toEqual([]);
  }
  await page.getByText("Como faço o pedido?", { exact: true }).click();
  const faq = await new AxeBuilder({ page }).analyze();
  expect(faq.violations, violationText("faq", faq)).toEqual([]);
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await buy.click();
  await expect(page.getByRole("button", { name: "Abrir carrinho" }).first()).toContainText("1");
  await openCart(page);
  await page
    .getByRole("dialog", { name: "Carrinho" })
    .getByRole("button", { name: "Esvaziar" })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "Carrinho limpo" })).toBeVisible();
  const toast = await new AxeBuilder({ page }).analyze();
  expect(toast.violations, violationText("toast", toast)).toEqual([]);
});

const MINIMUM_UNDO_TEXT_CONTRAST = 4.5;
const MINIMUM_UNDO_EDGE_CONTRAST = 3;
const WCAG_BLUE_WEIGHT = 0.0722;
const WCAG_CHANNEL_CUTOFF = 0.03928;
const WCAG_CHANNEL_DIVISOR = 12.92;
const WCAG_CONTRAST_LUMINANCE_PAD_PERCENT = 0.05;
const WCAG_GREEN_WEIGHT = 0.7152;
const WCAG_SRGB_CHANNEL_LINEAR_BIAS = 0.055;
const WCAG_LINEAR_SCALE = 1.055;
const WCAG_RED_WEIGHT = 0.2126;
const WCAG_RGB_CHANNEL_COUNT = 3;
const WCAG_RGB_MAX = 255;
const WCAG_SRGB_EXPONENT = 2.4;
const WCAG_LUMINANCE = {
  BLUE_WEIGHT: WCAG_BLUE_WEIGHT,
  CHANNEL_CUTOFF: WCAG_CHANNEL_CUTOFF,
  CHANNEL_DIVISOR: WCAG_CHANNEL_DIVISOR,
  CONTRAST_OFFSET: WCAG_CONTRAST_LUMINANCE_PAD_PERCENT,
  GREEN_WEIGHT: WCAG_GREEN_WEIGHT,
  LINEAR_OFFSET: WCAG_SRGB_CHANNEL_LINEAR_BIAS,
  LINEAR_SCALE: WCAG_LINEAR_SCALE,
  RED_WEIGHT: WCAG_RED_WEIGHT,
  RGB_CHANNEL_COUNT: WCAG_RGB_CHANNEL_COUNT,
  RGB_MAX: WCAG_RGB_MAX,
  SRGB_EXPONENT: WCAG_SRGB_EXPONENT,
};

function violationText(label, results) {
  return results.violations
    .map((violation) => `${label} ${violation.id} ${violation.help}`)
    .join("\n");
}

async function toastSurfaceContrast(page, toast) {
  await toast.scrollIntoViewIfNeeded();
  return toast.evaluate((node, wcag) => {
    const message = node.querySelector("p");
    const undo = node.querySelector("button");
    if (message == null || undo == null) {
      return { messageText: 0, undoBorder: 0, undoRing: 0, undoText: 0 };
    }
    const toastStyles = getComputedStyle(node);
    const messageStyles = getComputedStyle(message);
    const undoStyles = getComputedStyle(undo);
    const parseRgb = (color) => {
      const parts = color.match(/\d+/gu);
      if (parts == null || parts.length < wcag.RGB_CHANNEL_COUNT) {
        return null;
      }
      return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
    };
    const channel = (value) => {
      const unit = value / wcag.RGB_MAX;
      if (unit <= wcag.CHANNEL_CUTOFF) {
        return unit / wcag.CHANNEL_DIVISOR;
      }
      return ((unit + wcag.LINEAR_OFFSET) / wcag.LINEAR_SCALE) ** wcag.SRGB_EXPONENT;
    };
    const luminance = (rgb) =>
      wcag.RED_WEIGHT * channel(rgb[0]) +
      wcag.GREEN_WEIGHT * channel(rgb[1]) +
      wcag.BLUE_WEIGHT * channel(rgb[2]);
    const ratio = (foreground, background) => {
      const first = luminance(foreground);
      const second = luminance(background);
      const lighter = Math.max(first, second);
      const darker = Math.min(first, second);
      return (lighter + wcag.CONTRAST_OFFSET) / (darker + wcag.CONTRAST_OFFSET);
    };
    const toastRgb = parseRgb(toastStyles.backgroundColor);
    const messageRgb = parseRgb(messageStyles.color);
    const undoTextRgb = parseRgb(undoStyles.color);
    const undoSurfaceRgb = parseRgb(undoStyles.backgroundColor);
    const undoIsTransparent =
      undoStyles.backgroundColor === "transparent" ||
      /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\)/u.test(undoStyles.backgroundColor);
    const undoContrastBase = undoIsTransparent ? toastRgb : undoSurfaceRgb;
    const borderRgb = parseRgb(undoStyles.borderTopColor);
    const ringRgb = parseRgb(undoStyles.outlineColor);
    if (
      toastRgb == null ||
      messageRgb == null ||
      undoTextRgb == null ||
      undoContrastBase == null ||
      borderRgb == null ||
      ringRgb == null
    ) {
      return { messageText: 0, undoBorder: 0, undoRing: 0, undoText: 0 };
    }
    return {
      messageText: ratio(messageRgb, toastRgb),
      undoBorder: ratio(borderRgb, undoContrastBase),
      undoRing: ratio(ringRgb, undoContrastBase),
      undoText: ratio(undoTextRgb, undoContrastBase),
    };
  }, WCAG_LUMINANCE);
}

function expectToastContrast(contrast) {
  expect(contrast.messageText).toBeGreaterThanOrEqual(MINIMUM_UNDO_TEXT_CONTRAST);
  expect(contrast.undoText).toBeGreaterThanOrEqual(MINIMUM_UNDO_TEXT_CONTRAST);
  expect(contrast.undoBorder).toBeGreaterThanOrEqual(MINIMUM_UNDO_EDGE_CONTRAST);
  expect(contrast.undoRing).toBeGreaterThanOrEqual(MINIMUM_UNDO_EDGE_CONTRAST);
}

test("toast undo text contrasts with the toast background", async ({ page }, information) => {
  const theme = information.project.name.includes("dark") ? "dark" : "light";
  await page.addInitScript((saved) => {
    localStorage.setItem("atelie-theme", saved);
  }, theme);
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  }
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const cartToast = page.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await expect(cartToast).toBeVisible();
  await cartToast.getByRole("button", { name: "Desfazer" }).focus();
  expectToastContrast(await toastSurfaceContrast(page, cartToast));
  await page.goto("/");
  await page.getByRole("button", { exact: true, name: "Ursinho" }).click();
  await page.getByRole("button", { name: /Limpar tudo/ }).click();
  const boardToast = page.getByRole("status").filter({ hasText: "Quadro limpo" });
  await expect(boardToast).toBeVisible();
  await boardToast.getByRole("button", { name: "Desfazer" }).focus();
  expectToastContrast(await toastSurfaceContrast(page, boardToast));
});
