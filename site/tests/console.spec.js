const FIRST_LOAD_COUNT = 1;
const SAVED_CART_KIT = [
  {
    color: "",
    eventDate: "",
    gender: "Menina",
    image: "/assets/products/01-girls-luxury-kit.svg",
    imageAlt: "Kit Festa Luxo 3D",
    name: "Kit Festa Luxo 3D",
    notes: "",
    page: "/produtos/kit-festa-luxo-meninas.html",
    personAge: "25",
    personName: "Helena",
    personTheme: "",
    price: "R$ 5,50",
    quantity: 1,
    units: "25",
  },
];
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

async function disableCache(page) {
  const session = await page.context().newCDPSession(page);
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  await session.send("Network.clearBrowserCache");
}

test("production pages render on the first load and stay quiet", async ({ page }) => {
  const errors = [];
  attachConsoleWatchers(page, errors);
  await disableCache(page);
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

test("a restored cart renders on the first load without script errors", async ({ page }) => {
  const errors = [];
  attachConsoleWatchers(page, errors);
  await page.addInitScript((cart) => {
    localStorage.setItem("atelie-cart", JSON.stringify(cart));
    localStorage.setItem("atelie-theme", "light");
  }, SAVED_CART_KIT);
  await disableCache(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
  await expect(page.getByRole("main")).toBeVisible();
  expect(errors).toEqual([]);
});

test("saved state survives a cold load and client-router navigation", async ({ page, context }) => {
  const errors = [];
  attachConsoleWatchers(page, errors);
  await context.addInitScript((cart) => {
    localStorage.setItem("atelie-cart", JSON.stringify(cart));
    localStorage.setItem("atelie-theme", "dark");
  }, SAVED_CART_KIT);
  await disableCache(page);
  let loads = 0;
  page.on("load", () => {
    loads += 1;
  });
  await page.goto("/");
  await page.getByRole("button", { exact: true, name: "Ursinho" }).click();
  await expect(page.getByRole("group", { name: /Ursinho/ })).toBeVisible();
  await page.getByRole("switch", { name: "Modo escuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: /Abrir carrinho/ }).first()).toContainText("1");
  const mobileCatalog = page
    .getByRole("banner")
    .getByRole("link", { exact: true, name: "Ver catálogo" });
  const catalogLink = (await mobileCatalog.isVisible())
    ? mobileCatalog
    : page.getByRole("link", { exact: true, name: "Catálogo" });
  await catalogLink.click();
  await expect(page).toHaveURL(/catalogo/);
  expect(loads).toBe(FIRST_LOAD_COUNT);
  await page.getByRole("link", { exact: true, name: "Kit Festa Luxo 3D" }).click();
  await expect(page).toHaveURL(/kit-festa-luxo-meninas/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(loads).toBe(FIRST_LOAD_COUNT);
  expect(errors).toEqual([]);
});
