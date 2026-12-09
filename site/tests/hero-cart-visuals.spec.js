const { test, expect } = require("@playwright/test");
const MEDIA_WIDTH_TOLERANCE_IN_PIXELS = 2;
const HERO_MEDIA_MAX_HEIGHT_IN_PERCENT = 52;
const PERCENT_SCALE = 100;
const POSTER_ASPECT_RATIO_TOLERANCE = 0.01;
const HERO_WIDTH_TOLERANCE_IN_PIXELS = 2;
const HERO_LAYOUT_STABILITY_WINDOW_IN_MILLISECONDS = 1500;
const HERO_LAYOUT_SAMPLE_INTERVAL_IN_MILLISECONDS = 50;

test("the home video fills a compact frame before its media loads", async ({ page }) => {
  await page.route("**/assets/hero-kits.mp4", (route) => route.abort());
  await page.goto("/");
  const frame = await page.locator('[data-part="hero-motion"]').boundingBox();
  const video = await page.locator('[data-part="hero-motion"] video').boundingBox();
  const featureCard = await page.locator('[data-feature="best"]').boundingBox();
  const posterAspectRatio = await page
    .locator('[data-part="hero-motion"] video')
    .evaluate(async (element) => {
      const poster = new Image();
      poster.src = element.poster;
      await poster.decode();
      return poster.naturalWidth / poster.naturalHeight;
    });
  const frameAspectRatio = frame.width / frame.height;
  expect(Math.abs(video.width - frame.width)).toBeLessThanOrEqual(MEDIA_WIDTH_TOLERANCE_IN_PIXELS);
  expect(Math.abs(posterAspectRatio - frameAspectRatio)).toBeLessThan(
    POSTER_ASPECT_RATIO_TOLERANCE,
  );
  expect((frame.height / featureCard.height) * PERCENT_SCALE).toBeLessThan(
    HERO_MEDIA_MAX_HEIGHT_IN_PERCENT,
  );
});

test("the home video loops from its first frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/assets/hero-kits.mp4", (route) => route.abort());
  await page.goto("/");
  const video = page.locator('[data-part="hero-motion"] video');
  await expect(video).toHaveAttribute("loop");
});

test("the home video frame keeps its width when the remote font is unavailable", async ({
  page,
}) => {
  await page.route("**/fonts.googleapis.com/**", (route) => route.abort());
  await page.route("**/assets/hero-kits.mp4", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const frame = page.locator('[data-part="hero-motion"]');
  const widths = [];
  const sampleCount = Math.ceil(
    HERO_LAYOUT_STABILITY_WINDOW_IN_MILLISECONDS / HERO_LAYOUT_SAMPLE_INTERVAL_IN_MILLISECONDS,
  );
  for (let sample = 0; sample < sampleCount; sample += 1) {
    const frameBox = await frame.boundingBox();
    expect(frameBox).not.toBeNull();
    widths.push(frameBox.width);
    await page.waitForTimeout(HERO_LAYOUT_SAMPLE_INTERVAL_IN_MILLISECONDS);
  }
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(
    HERO_WIDTH_TOLERANCE_IN_PIXELS,
  );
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

test("the cart thumbnail preserves the product image colors in dark mode", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("atelie-theme", "dark"));
  await page.goto("/produtos/kit-festa-aventura-meninos");
  await expect(page.locator('[data-part="product-art-live"]')).toBeVisible();
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const cart = page.getByRole("dialog", { name: "Carrinho" });
  const item = cart.getByRole("listitem");
  await expect(item).toBeVisible();
  const thumbnail = item.locator('[data-part="cart-thumbnail"]');
  await expect(thumbnail).toBeVisible();
  await expect(thumbnail).toHaveAttribute("src", /^data:image\/svg\+xml/);
  await expect(thumbnail).toHaveCSS("filter", "none");
});
