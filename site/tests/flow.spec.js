const { test, expect } = require("@playwright/test");

async function freeze(page) {
  await page.addStyleTag({
    content:
      "*,*::before,*::after{animation:none!important;transition:none!important}.snow{display:none!important}html,body{height:auto!important;max-height:none!important;overflow:visible!important}.header,.footer{position:relative!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important}main{position:relative!important;inset:auto!important;overflow:visible!important;height:auto!important;padding-top:0!important;padding-bottom:0!important}@media (max-width:45rem){main{padding-bottom:6.5rem!important}}",
  });
  await page.evaluate(async () => {
    document.querySelectorAll("video").forEach((video) => {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        /* a still frame is enough for the screenshot */
      }
    });
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  });
}

test.beforeEach(async ({ page }, testInformation) => {
  const theme = testInformation.project.name.includes("dark") ? "dark" : "light";
  await page.emulateMedia({
    reducedMotion: "reduce",
    colorScheme: theme === "dark" ? "dark" : "light",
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
  await freeze(page);
  await expect(page.locator("h1")).toContainText("memórias inesquecíveis");
  await expect(page).toHaveScreenshot("home.png", { fullPage: true });

  await page.goto("/catalogo.html");
  await freeze(page);
  await expect(page.locator("h1")).toHaveText("Catálogo");
  await expect(page).toHaveScreenshot("catalogo.png", { fullPage: true });

  await page.goto("/produtos/kit-sacolinhas-meninas.html");
  await freeze(page);
  await expect(page.locator("h1")).toHaveText("Kit Sacolinhas Personalizadas");
  await page
    .locator(".product-art-live")
    .waitFor({ state: "attached", timeout: 8000 })
    .catch(() => {});
  await freeze(page);
  await expect(page).toHaveScreenshot("ficha.png", { fullPage: true });

  await page.locator("[name=person-name]").fill("Helena");
  await page.locator("[name=person-age]").fill("5 anos");
  await page.locator(".choice-gender").getByText("Menina", { exact: true }).click();
  await page.locator(".theme-choices").getByText("Jardim", { exact: true }).click();
  await page.locator("[name=person-date]").fill("02062027");
  await page.locator("button.button-buy-whatsapp").click();

  const cart = page.locator("#cart-dialog");
  await expect(cart).toBeVisible();
  await expect(page.locator("#cart-title")).toHaveText("Carrinho");
  await expect(cart.locator(".cart-unit")).toContainText("R$ 79");
  await freeze(page);
  await expect(page).toHaveScreenshot("carrinho.png");

  await cart.locator(".coupon-input").fill("bemvindo");
  await cart.locator(".coupon-apply").click();
  await expect(cart.locator(".coupon-status")).toHaveText("Cupom aplicado");
  await expect(cart.locator(".price-strike")).toHaveText("R$ 79");
  await expect(cart.locator(".cart-total strong")).toHaveText("R$ 75,05");
  const freight = cart.locator("#freight-form");
  await expect
    .poll(async () =>
      cart.evaluate(() => {
        const form = document.querySelector("#freight-form");
        const total = document.querySelector(".cart-total");
        if (!form || !total) return false;
        return Boolean(form.compareDocumentPosition(total) & Node.DOCUMENT_POSITION_FOLLOWING);
      }),
    )
    .toBe(true);

  await freight.locator("input").fill("49010000");
  await freight.locator("button[type=submit]").click();
  await expect(page.locator("#freight-result")).toContainText("Sergipe");

  const href = await page.locator("#cart-send").getAttribute("href");
  expect(href).toContain("https://wa.me/5579999211250");
  expect(decodeURIComponent(href)).toContain("BEMVINDO");
  const popupPromise = page.waitForEvent("popup", { timeout: 4000 }).catch(() => null);
  await page.locator("#cart-send").click();
  const popup = await popupPromise;
  if (popup) await popup.close();
});
