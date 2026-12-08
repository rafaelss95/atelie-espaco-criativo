const { test, expect } = require("@playwright/test");
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const NAVIGATION_LABELS = [
  "Catálogo",
  "Como funciona",
  "Dúvidas frequentes",
  "Feedbacks",
  "Nossa história",
];

test("desktop navigation keeps all links visible @desktop-navigation", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(width < DESKTOP_WIDTH_IN_PIXELS, "desktop navigation");
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  for (const label of NAVIGATION_LABELS) {
    await expect(navigation.getByRole("link", { name: label })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: /menu/i })).toBeHidden();
});
