const EDGE_CENTER_DIVISOR = 2;
const BADGE_SAMPLE_WINDOW_MS = 450;
const MINIMUM_BADGE_HEIGHT_IN_PIXELS = 14;
const MINIMUM_BADGE_WIDTH_IN_PIXELS = 14;
const { test, expect } = require("@playwright/test");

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
  let reloaded = false;
  page.once("load", () => {
    reloaded = true;
  });
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) {
    await menu.click();
  }
  await page.getByRole("link", { exact: true, name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  expect(reloaded).toBe(false);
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
    if (badge === null) {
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
  }, BADGE_SAMPLE_WINDOW_MS);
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
  await expect(dialog.getByText("R$ 89").first()).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Pedir no WhatsApp/ })).toHaveAttribute(
    "aria-disabled",
    "false",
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
