const COFRINHO_TOTAL_AT_TWENTY_FIVE = "R$ 130,75";
const COFRINHO_CART_LINE_AT_TWENTY_FIVE = "R$ 137,50";
const COFRINHO_IMAGE_LABEL = "Cofrinho personalizado com etiqueta no tema da festa";
const DESKTOP_HEIGHT_IN_PIXELS = 800;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const PHONE_HEIGHT_IN_PIXELS = 844;
const PHONE_WIDTH_IN_PIXELS = 390;
const { test, expect } = require("@playwright/test");

test.describe("per-piece pricing", () => {
  test("Cofrinho totals twenty-five pieces at catalog and cart", async ({ page }) => {
    await page.goto("/produtos/cofrinho.html");
    await page
      .getByRole("group", { name: "Quantidade de peças" })
      .getByText("25", { exact: true })
      .click();
    await expect(
      page.getByText(`Total: ${COFRINHO_TOTAL_AT_TWENTY_FIVE} para 25 peças`),
    ).toBeVisible();
    await page.getByRole("button", { name: /Adicionar ao carrinho/i }).click();
    await page.getByRole("button", { name: /Abrir carrinho/i }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: COFRINHO_CART_LINE_AT_TWENTY_FIVE }),
    ).toBeVisible();
  });
  for (const size of [
    { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
    { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
  ]) {
    test(`Cofrinho photo loads at ${size.width}x${size.height}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: size });
      const page = await context.newPage();
      await page.goto("/produtos/cofrinho.html");
      const image = page.getByRole("img", { name: COFRINHO_IMAGE_LABEL });
      await expect(image).toBeVisible();
      const box = await image.boundingBox();
      expect(box.width).toBeGreaterThan(0);
      expect(box.height).toBeGreaterThan(0);
      await context.close();
    });
  }
});
