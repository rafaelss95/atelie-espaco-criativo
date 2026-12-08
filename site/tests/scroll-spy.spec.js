const { test, expect } = require("@playwright/test");
const ACTIVE_UNDERLINE_TRANSFORM = "matrix(1, 0, 0, 1, 0, 0)";
const DESKTOP_HEIGHT_IN_PIXELS = 900;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const SCROLL_DISTANCE_IN_PIXELS = 1500;

test("the active navigation underline follows scrolling past the linked section", async ({
  page,
}) => {
  await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const processLink = navigation.getByRole("link", { name: "Como funciona" });
  await processLink.click();
  await expect(processLink).toHaveAttribute("data-active", "");
  await page.locator("main").hover();
  await page.mouse.wheel(0, SCROLL_DISTANCE_IN_PIXELS);
  const activeLink = navigation.locator("a[data-active]");
  await expect(activeLink).toHaveCount(1);
  await expect.poll(() => activeLink.getAttribute("data-scroll")).not.toBe("como-funciona");
  await expect
    .poll(() => activeLink.evaluate((link) => getComputedStyle(link, "::after").transform))
    .toBe(ACTIVE_UNDERLINE_TRANSFORM);
  await expect(processLink).not.toHaveAttribute("data-active", "");
});
