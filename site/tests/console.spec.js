const FIRST_LOAD_COUNT = 1;
const { expect, test } = require("@playwright/test");

test("production pages render on the first load and stay quiet", async ({ page, context }) => {
  const errors = [];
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
  const session = await context.newCDPSession(page);
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  await session.send("Network.clearBrowserCache");
  let loads = 0;
  page.on("load", () => {
    loads += 1;
  });
  await page.goto("/");
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  expect(loads).toBe(FIRST_LOAD_COUNT);
  await page.getByRole("link", { exact: true, name: "Catálogo" }).click();
  await expect(page).toHaveURL(/catalogo/);
  await expect(page.getByRole("heading", { name: "Kit Festa Luxo 3D" })).toBeVisible();
  await page.getByRole("link", { exact: true, name: "Kit Festa Luxo 3D" }).click();
  await expect(page).toHaveURL(/kit-festa-luxo-meninas/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(loads).toBe(FIRST_LOAD_COUNT);
  expect(errors).toEqual([]);
});
