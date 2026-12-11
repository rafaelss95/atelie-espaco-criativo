const { test, expect } = require("@playwright/test");
const ACTIVE_UNDERLINE_TRANSFORM = "matrix(1, 0, 0, 1, 0, 0)";
const DESKTOP_HEIGHT_IN_PIXELS = 900;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const END_SCROLL_DISTANCE_IN_PIXELS = 15_000;
const MENU_VIEWPORT_WIDTH_IN_PIXELS = 1270;
const POINTER_CENTER_DIVISOR = 2;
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

test("header navigation reaches feedbacks when clicked at the end of the page", async ({
  page,
}) => {
  await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/");
  const main = page.locator("main");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  await main.hover();
  await page.mouse.wheel(0, END_SCROLL_DISTANCE_IN_PIXELS);
  await expect(main).toHaveAttribute("data-scroll-end", "");
  const feedbackLink = navigation.getByRole("link", { exact: true, name: "Feedbacks" });
  const feedbackSection = page.locator('[data-part="feedbacks"]');
  await expect(feedbackSection).not.toBeInViewport();
  const feedbackLinkBox = await feedbackLink.boundingBox();
  if (!feedbackLinkBox) {
    throw new Error("O link Feedbacks não está visível no header desktop.");
  }
  await page.mouse.click(
    feedbackLinkBox.x + feedbackLinkBox.width / POINTER_CENTER_DIVISOR,
    feedbackLinkBox.y + feedbackLinkBox.height / POINTER_CENTER_DIVISOR,
  );
  await expect(feedbackSection).toBeInViewport();
  await expect(feedbackLink).toHaveAttribute("data-active", "");
});

test("header navigation reaches our story when clicked at the end of the page", async ({
  page,
}) => {
  await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/");
  const main = page.locator("main");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const storyLink = navigation.getByRole("link", { exact: true, name: "Nossa história" });
  const storySection = page.locator('[data-part="nossa-historia"]');
  await main.hover();
  await page.mouse.wheel(0, END_SCROLL_DISTANCE_IN_PIXELS);
  await expect(main).toHaveAttribute("data-scroll-end", "");
  await expect(page.getByRole("contentinfo")).toHaveAttribute("data-in", "");
  await expect(storySection).not.toBeInViewport();
  await storyLink.click();
  await expect(storySection).toBeInViewport();
  await expect(page.getByRole("contentinfo")).not.toHaveAttribute("data-in", "");
  await expect(storyLink).toHaveAttribute("data-active", "");
});

test("header navigation scrolls from frequently asked questions to our story", async ({ page }) => {
  await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/#duvidas-frequentes");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const faqSection = page.locator('[data-part="duvidas-frequentes"]');
  const storyLink = navigation.getByRole("link", { exact: true, name: "Nossa história" });
  const storySection = page.locator('[data-part="nossa-historia"]');
  await expect(faqSection).toBeInViewport();
  await storyLink.click();
  await expect(page).toHaveURL(/#nossa-historia$/u);
  await expect(storySection).toBeInViewport();
  await expect(storyLink).toHaveAttribute("data-active", "");
});

test("header navigation closes the cart and reaches feedbacks from the page end", async ({
  page,
}) => {
  await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
  await page.goto("/");
  const main = page.locator("main");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  await main.hover();
  await page.mouse.wheel(0, END_SCROLL_DISTANCE_IN_PIXELS);
  await expect(main).toHaveAttribute("data-scroll-end", "");
  const feedbackSection = page.locator('[data-part="feedbacks"]');
  await expect(feedbackSection).not.toBeInViewport();
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  const cart = page.getByRole("dialog", { name: "Carrinho" });
  await expect(cart).toBeVisible();
  const feedbackLink = navigation.getByRole("link", { exact: true, name: "Feedbacks" });
  await feedbackLink.click();
  await expect(cart).toBeHidden();
  await expect(feedbackSection).toBeInViewport();
  await expect(feedbackLink).toHaveAttribute("data-active", "");
});

test("collapsed header navigation reaches our story from the page end", async ({ page }) => {
  await page.setViewportSize({
    height: DESKTOP_HEIGHT_IN_PIXELS,
    width: MENU_VIEWPORT_WIDTH_IN_PIXELS,
  });
  await page.goto("/");
  const main = page.locator("main");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const storyLink = navigation.getByRole("link", { exact: true, name: "Nossa história" });
  await main.hover();
  await page.mouse.wheel(0, END_SCROLL_DISTANCE_IN_PIXELS);
  await expect(main).toHaveAttribute("data-scroll-end", "");
  await page.getByRole("button", { name: /menu/i }).click();
  await expect(navigation).toHaveAttribute("data-open", "");
  await storyLink.click();
  await expect(navigation).not.toHaveAttribute("data-open", "");
  await expect(page.locator('[data-part="nossa-historia"]')).toBeInViewport();
  await expect(storyLink).toHaveAttribute("data-active", "");
});
