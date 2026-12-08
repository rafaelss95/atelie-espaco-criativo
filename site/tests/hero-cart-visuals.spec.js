const { test, expect } = require("@playwright/test");
const MEDIA_WIDTH_TOLERANCE_IN_PIXELS = 2;
const HERO_MEDIA_MAX_HEIGHT_IN_PERCENT = 52;
const PERCENT_SCALE = 100;

test("the home video fills a compact frame before its media loads", async ({ page }) => {
  await page.route("**/assets/hero-kits.mp4", (route) => route.abort());
  await page.goto("/");
  const frame = await page.locator('[data-part="hero-motion"]').boundingBox();
  const video = await page.locator('[data-part="hero-motion"] video').boundingBox();
  const featureCard = await page.locator('[data-feature="best"]').boundingBox();
  expect(Math.abs(video.width - frame.width)).toBeLessThanOrEqual(MEDIA_WIDTH_TOLERANCE_IN_PIXELS);
  expect((frame.height / featureCard.height) * PERCENT_SCALE).toBeLessThan(
    HERO_MEDIA_MAX_HEIGHT_IN_PERCENT,
  );
});

test("the home video uses a controlled loop for its opening frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/assets/hero-kits.mp4", (route) => route.abort());
  await page.goto("/");
  const video = page.locator('[data-part="hero-motion"] video');
  await expect(video).not.toHaveAttribute("loop");
});

test("the cart remove button keeps a visible border on hover", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  const removeButton = dialog.getByRole("button", { name: "Remover" });
  await removeButton.hover();
  const border = await removeButton.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      color: style.borderColor,
      style: style.borderStyle,
      width: style.borderWidth,
    };
  });
  expect(border.color).not.toBe("rgba(0, 0, 0, 0)");
  expect(border.style).not.toBe("none");
  expect(border.width).not.toBe("0px");
});
