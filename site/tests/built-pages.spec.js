const { expect, test } = require("@playwright/test");

function attachConsoleWatchers(page, errors) {
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }
    const location = message.location().url;
    if (location.includes("/local/review.js") || message.text().includes("/local/review.js")) {
      return;
    }
    errors.push(`${message.text()} ${location}`);
  });
}

test("@built-quiet built shop routes stay free of page and console errors", async ({ page }) => {
  const errors = [];
  attachConsoleWatchers(page, errors);
  await page.goto("/");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const catalogLink =
    (await page
      .getByRole("banner")
      .getByRole("link", { exact: true, name: "Ver catálogo" })
      .isVisible())
      ? page.getByRole("banner").getByRole("link", { exact: true, name: "Ver catálogo" })
      : page.getByRole("link", { exact: true, name: "Catálogo" });
  await catalogLink.click();
  await expect(page).toHaveURL(/catalogo/);
  await expect(page.getByRole("heading", { name: "Kit Festa Luxo 3D" })).toBeVisible();
  await page.getByRole("link", { exact: true, name: "Kit Festa Luxo 3D" }).click();
  await expect(page).toHaveURL(/kit-festa-luxo-meninas/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});