const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }, testInformation) => {
  const theme = testInformation.project.name.includes("dark") ? "dark" : "light";
  await page.emulateMedia({
    colorScheme: theme === "dark" ? "dark" : "light",
    reducedMotion: "reduce",
  });
  await page.addInitScript((chosen) => {
    localStorage.setItem("atelie-theme", chosen);
    localStorage.removeItem("atelie-cart");
    localStorage.removeItem("atelie-coupon");
    localStorage.removeItem("atelie-cep");
    sessionStorage.removeItem("atelie-cart-opened");
  }, theme);
  await page.route("**/*.mp4", (route) => route.abort());
});

test("home, catalog, product form, cart, coupon, freight, and WhatsApp", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("memórias inesquecíveis");
  await page.getByRole("link", { exact: true, name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/catalogo/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Catálogo");
  await page.getByRole("link", { name: "Kit Sacolinhas Personalizadas" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kit Sacolinhas Personalizadas");
  await page.getByLabel("Nome").fill("Helena");
  await page.getByLabel("Idade").fill("5 anos");
  await page.getByText("Menina", { exact: true }).click();
  await page.getByText("Princesa", { exact: true }).click();
  await page.getByLabel("Data do evento").fill("02062027");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const cart = page.getByRole("dialog", { name: "Carrinho" });
  await expect(cart).toBeVisible();
  await expect(cart.getByRole("listitem").getByText("R$ 75", { exact: true })).toBeVisible();
  await cart.getByLabel("Cupom").fill("bemvindo");
  await cart.getByRole("button", { name: "Aplicar" }).click();
  await expect(cart.getByText("Cupom aplicado")).toBeVisible();
  await expect(cart.getByText("R$ 67,74").first()).toBeVisible();
  await cart.getByLabel("CEP").fill("49010000");
  await cart.getByRole("button", { name: "Calcular frete" }).click();
  await expect(cart.getByText(/Sergipe/)).toBeVisible();
  const order = cart.getByRole("link", { name: /Pedir no WhatsApp/ });
  const storeBody = require("node:fs").readFileSync(
    require("node:path").join(__dirname, "..", "..", "source", "store.ts"),
    "utf8",
  );
  const phoneMatch = storeBody.match(/whatsapp:\s*\{[^}]*number: "(\d+)"/su);
  await expect(order).toHaveAttribute("href", new RegExp(phoneMatch[1]));
});

test("birthday and baptism filter icons stay visible in the light theme", async ({ page }) => {
  await page.goto("/catalogo");
  const birthdayTab = page.getByRole("tab", { name: "Aniversário" });
  const baptismTab = page.getByRole("tab", { name: "Batizado" });
  await expect(birthdayTab.locator("svg path").nth(1)).toHaveCSS("fill", "rgb(226, 88, 138)");
  await expect(baptismTab.locator("svg path").nth(0)).toHaveCSS("stroke", "rgb(36, 114, 158)");
});

test("the product preview name placeholder is concise", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const preview = page.getByRole("group", { name: "Prévia do kit" });
  await expect(preview.getByText("Nome", { exact: true }).last()).toBeVisible();
});

test("cart coupon and postal code drafts stay local until applied", async ({ page }) => {
  await page.goto("/produtos/lousa-magica");
  const pageFields = page.locator('[data-scope="page"]');
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const cart = page.getByRole("dialog", { name: "Carrinho" });
  const cartFields = cart.locator('[data-scope="cart"]');
  await cartFields.getByLabel("Cupom").fill("bemvindo");
  await cartFields.getByLabel("CEP").fill("49010000");
  await expect(pageFields.getByLabel("Cupom")).toHaveValue("");
  await expect(pageFields.getByLabel("CEP")).toHaveValue("");
  await cart.getByRole("button", { name: "Fechar carrinho" }).click();
  await expect(pageFields.getByLabel("Cupom")).toHaveValue("");
  await expect(pageFields.getByLabel("CEP")).toHaveValue("");
});

test("applied cart coupon and postal code sync outside after closing the cart", async ({
  page,
}) => {
  await page.goto("/produtos/lousa-magica");
  const pageFields = page.locator('[data-scope="page"]');
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const cart = page.getByRole("dialog", { name: "Carrinho" });
  const cartFields = cart.locator('[data-scope="cart"]');
  await cartFields.getByLabel("Cupom").fill("bemvindo");
  await cartFields.getByRole("button", { name: "Aplicar" }).click();
  await expect(cart.getByText(/Cupom aplicado/)).toBeVisible();
  await expect(pageFields.getByLabel("Cupom")).toHaveValue("");
  await cart.getByLabel("CEP").fill("49010000");
  await cart.getByRole("button", { name: "Calcular frete" }).click();
  await expect(cart.getByText(/Estimativa para Sergipe/)).toBeVisible();
  await expect(pageFields.getByLabel("CEP")).toHaveValue("");
  await cart.getByRole("button", { name: "Fechar carrinho" }).click();
  await expect(pageFields.getByLabel("Cupom")).toHaveValue("BEMVINDO");
  await expect(pageFields.getByLabel("CEP")).toHaveValue("49010-000");
});
