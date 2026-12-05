const EDGE_CENTER_DIVISOR = 2;
const BADGE_SAMPLE_WINDOW_IN_MILLISECONDS = 450;
const MINIMUM_BADGE_HEIGHT_IN_PIXELS = 14;
const MINIMUM_BADGE_WIDTH_IN_PIXELS = 14;
const CART_CLOSE_CONTRAST_MINIMUM_RATIO = 3;
const MINIMUM_TOUCH_TARGET_IN_PIXELS = 44;
const PHONE_VIEWPORT_WIDTH_IN_PIXELS = 390;
const WIDE_VIEWPORT_WIDTH_IN_PIXELS = 1280;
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
const { test, expect } = require("@playwright/test");

function cartViewport(width) {
  return width === PHONE_VIEWPORT_WIDTH_IN_PIXELS || width === WIDE_VIEWPORT_WIDTH_IN_PIXELS;
}

async function animationCount(locator) {
  return locator.evaluate((node) => {
    const target = node.closest("details") ?? node;
    return target.getAnimations().length;
  });
}

test("the side cart tab opens the drawer", async ({ page }) => {
  await page.goto("/");
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  const box = await edge.boundingBox();
  await page.mouse.click(
    box.x + box.width / EDGE_CENTER_DIVISOR,
    box.y + box.height / EDGE_CENTER_DIVISOR,
  );
  await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeVisible();
});

test("the cart opens and closes on the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  await expect(dialog).toBeHidden();
});

test("the cart still opens after a real catalog navigation", async ({ page }) => {
  await page.goto("/");
  let hasReloaded = false;
  page.once("load", () => {
    hasReloaded = true;
  });
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) {
    await menu.click();
  }
  await page.getByRole("link", { exact: true, name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  expect(hasReloaded).toBe(false);
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  await expect(dialog).toBeHidden();
});

test("the cart badge stays visible while the count updates", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  await page.getByLabel("Nome").fill("Helena");
  await page.getByText("Menina", { exact: true }).click();
  await page.getByText("25", { exact: true }).click();
  const addButton = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  const samplesPromise = addButton.evaluate((submit, sampleWindowMs) => {
    const badge = document.querySelector("[data-part='cart-count']");
    if (badge == null) {
      return Promise.resolve([]);
    }
    return new Promise((resolve) => {
      submit.addEventListener(
        "click",
        () => {
          const rows = [];
          const deadline = performance.now() + sampleWindowMs;
          const sample = () => {
            const box = badge.getBoundingClientRect();
            rows.push({
              height: box.height,
              hidden: badge.hidden,
              text: badge.textContent?.trim() ?? "",
              width: box.width,
            });
            if (performance.now() < deadline) {
              requestAnimationFrame(sample);
            } else {
              resolve(rows);
            }
          };
          requestAnimationFrame(sample);
        },
        { once: true },
      );
    });
  }, BADGE_SAMPLE_WINDOW_IN_MILLISECONDS);
  await addButton.click();
  const samples = await samplesPromise;
  expect(samples.length).toBeGreaterThan(0);
  expect(
    samples.every(
      (sample) =>
        !sample.hidden &&
        sample.text === "1" &&
        sample.width >= MINIMUM_BADGE_WIDTH_IN_PIXELS &&
        sample.height >= MINIMUM_BADGE_HEIGHT_IN_PIXELS,
    ),
  ).toBe(true);
});

test("the cart close button stays flat, large, and readable", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(
    width !== PHONE_VIEWPORT_WIDTH_IN_PIXELS && width !== WIDE_VIEWPORT_WIDTH_IN_PIXELS,
    "390 or 1280",
  );
  await page.goto("/");
  const opener = page.getByRole("button", { exact: true, name: "Carrinho" });
  await (information.project.use.hasTouch ? opener.tap() : opener.click());
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Fechar carrinho" });
  await expect(close).toBeVisible();
  const metrics = await close.evaluate(
    (node, wcag) => {
      const computed = getComputedStyle(node);
      const panel = node.closest(".cart-dialog");
      const panelColor = panel ? getComputedStyle(panel).backgroundColor : "rgb(255, 255, 255)";
      const box = node.getBoundingClientRect();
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
      const ink = parseRgb(computed.color);
      const panelRgb = parseRgb(panelColor);
      const contrast = ink && panelRgb ? ratio(ink, panelRgb) : Number.NEGATIVE_INFINITY;
      return {
        background: computed.backgroundColor,
        contrast,
        height: box.height,
        width: box.width,
      };
    },
    {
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
    },
  );
  expect(metrics.width).toBeGreaterThanOrEqual(MINIMUM_TOUCH_TARGET_IN_PIXELS);
  expect(metrics.height).toBeGreaterThanOrEqual(MINIMUM_TOUCH_TARGET_IN_PIXELS);
  expect(metrics.background).toBe("rgba(0, 0, 0, 0)");
  expect(metrics.contrast).toBeGreaterThanOrEqual(CART_CLOSE_CONTRAST_MINIMUM_RATIO);
  await close.focus();
  const ring = await close.evaluate((node) => {
    const computed = getComputedStyle(node);
    return computed.outlineStyle !== "none" || computed.boxShadow !== "none";
  });
  expect(ring).toBe(true);
  await (information.project.use.hasTouch ? close.tap() : close.click());
  await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeHidden();
});

test("adding a kit from the product fills the cart drawer", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  await page.getByLabel("Nome").fill("Helena");
  await page.getByText("Menina", { exact: true }).click();
  await page.getByText("25", { exact: true }).click();
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const opener = page.getByRole("button", { name: "Abrir carrinho" }).first();
  await expect(opener).toContainText("1");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (await dialog.isVisible()) {
    await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
    await expect(dialog).toBeHidden();
  }
  await opener.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Kit Festa Luxo 3D")).toBeVisible();
  await expect(dialog.getByText("Helena")).toBeVisible();
  await expect(dialog.getByText("25", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Escolha um kit e adicione por aqui.")).toBeHidden();
  await expect(dialog.getByText("R$ 137,50").first()).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Pedir no WhatsApp/ })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("undoing a cleared cart restores the badge and leaves the order visible", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const opener = page.getByRole("button", { name: "Abrir carrinho" }).first();
  await expect(opener).toContainText("1");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    await opener.click();
  }
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = page.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await expect(toast).toBeVisible();
  await expect(opener).toContainText("0");
  const toastBox = await toast.boundingBox();
  const totalBox = await dialog.getByText("Total", { exact: true }).boundingBox();
  const orderBox = await dialog.getByRole("link", { name: /Pedir no WhatsApp/ }).boundingBox();
  expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(totalBox.y);
  expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(orderBox.y);
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(opener).toContainText("1");
  await expect(dialog.getByText("Kit Festa Luxo 3D")).toBeVisible();
});

test("the first add click counts right after the product loads", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  const loaded = page.waitForFunction(() => window.__atelieOrdersReady === true);
  await Promise.all([
    loaded,
    page.goto("/produtos/kit-festa-luxo-meninas.html", { waitUntil: "commit" }),
  ]);
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
});

test("the first add click still counts with reduced motion", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const loaded = page.waitForFunction(() => window.__atelieOrdersReady === true);
  await Promise.all([
    loaded,
    page.goto("/produtos/kit-festa-luxo-meninas.html", { waitUntil: "commit" }),
  ]);
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
});

test("removing a cart row shows the same undo toast", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  const buy = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await buy.click();
  const autoCart = page.getByRole("dialog", { name: "Carrinho" });
  if (await autoCart.isVisible()) {
    await autoCart.getByRole("button", { name: "Fechar carrinho" }).click();
    await expect(autoCart).toBeHidden();
  }
  await buy.click();
  const opener = page.getByRole("button", { name: /Abrir carrinho/ }).first();
  await expect(opener).toContainText("2");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
    await (information.project.use.hasTouch ? edge.tap() : edge.click());
  }
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Remover" }).click();
  const toast = page.getByRole("status").filter({ hasText: "Item removido" });
  await expect(toast).toBeVisible();
  await expect(opener).toContainText("0");
  await toast.getByRole("button", { name: "Desfazer" }).click();
  await expect(opener).toContainText("2");
  await expect(dialog.getByText("Kit Festa Luxo 3D")).toBeVisible();
});

test("the cart opens from a direct product visit", async ({ page }) => {
  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  await page.getByRole("button", { name: "Abrir carrinho" }).first().click();
  await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeVisible();
});

test("one question opens at a time and the answer animates", async ({ page }) => {
  await page.goto("/");
  const first = page.getByText("Como faço o pedido?", { exact: true });
  const second = page.getByText("Quanto tempo leva para produzir?", { exact: true });
  await first.scrollIntoViewIfNeeded();
  await first.hover();
  await expect.poll(() => animationCount(first)).toBeGreaterThan(0);
  await first.click();
  await expect(page.getByText("Conta a data da festa e quais itens você quer")).toBeVisible();
  await expect.poll(() => animationCount(first)).toBeGreaterThan(0);
  await second.click();
  await expect(page.getByText("A encomenda precisa ser feita com no mínimo 20 dias")).toBeVisible();
  await expect(page.getByText("Conta a data da festa e quais itens você quer")).toBeHidden();
  await first.focus();
  await expect(first).toBeFocused();
});
