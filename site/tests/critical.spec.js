const { test, expect } = require("@playwright/test");

async function animationCount(locator) {
  return locator.evaluate((node) => {
    const target = node.closest("details") ?? node;
    return target.getAnimations().length;
  });
}

test("the cart opens and closes on the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Carrinho", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Fechar carrinho" }).first().click();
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
  await page.getByRole("link", { name: "Catálogo", exact: true }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  expect(reloaded).toBe(false);
  await page.getByRole("button", { name: "Carrinho", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Fechar carrinho" }).first().click();
  await expect(dialog).toBeHidden();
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
