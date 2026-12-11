const { test, expect } = require("@playwright/test");
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const HEADER_CLEARANCE_TOLERANCE_IN_PIXELS = 2;
const VIEWPORT_HEIGHT_IN_PIXELS = 800;

test("header navigation reaches its section after closing the cart", async ({ page }) => {
  await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  await expect(dialog).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const faqLink = navigation.getByRole("link", { name: "Dúvidas frequentes" });
  await faqLink.click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate((tolerance) => {
        const section = document.querySelector('[data-part="duvidas-frequentes"]');
        const header = document.querySelector(".header");
        return (
          section.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - tolerance
        );
      }, HEADER_CLEARANCE_TOLERANCE_IN_PIXELS),
    )
    .toBe(true);
  await expect(
    page.getByRole("heading", { name: "Tudo o que você precisa saber antes de pedir" }),
  ).toBeInViewport();
});
