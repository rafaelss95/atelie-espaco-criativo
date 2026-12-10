const { test, expect } = require("@playwright/test");

test("removing a cart item does not show an undo toast", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const addButton = page.getByRole("button", { name: /Adicionar ao carrinho/ });
  await addButton.click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (!(await dialog.isVisible())) {
    await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  }
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Remover" }).click();
  await expect(dialog.locator("[data-part='cart-toast']")).toHaveCount(0);
  await expect(dialog.locator("[data-part='cart-list'] li")).toHaveCount(0);
});

test("empty cart copy refers to items rather than kits", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir carrinho" }).first().click();
  await expect(page.getByText("Adicione um item para começar seu pedido.")).toBeVisible();
});

test("live product art displays the personalization only once", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const preview = page.locator('[data-part="personalization-preview"]');
  await expect(preview.locator('[data-part="product-art-live"]')).toBeVisible();
  await expect(preview.locator('[data-part="personalization-art-name"]')).toHaveCount(1);
  await expect(preview.locator("[data-caption=name]")).toHaveCount(0);
});
