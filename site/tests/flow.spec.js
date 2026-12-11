const { test, expect } = require("@playwright/test");
const IMAGE_CENTER_DIVISOR = 2;
const IMAGE_CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS = 1;
const IMAGE_WIDTH_TOLERANCE_IN_PIXELS = 1;
const MILLISECONDS_PER_SECOND = 1000;
const PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS = 240;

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

test("the product preview shows its image navigation controls", async ({ page }) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const preview = page.getByRole("group", { name: "Prévia do kit" });
  const artwork = preview.locator('[data-part="product-art-live"]');
  const artworkContainer = preview.locator('[data-part="product-art-container"]');
  await expect(artwork).toBeVisible();
  await expect(preview.locator('[data-part="product-image-controls"]')).toBeVisible();
  await expect(preview.locator('[data-part="product-image-position"]')).toHaveCount(0);
  const imageBox = await artwork.boundingBox();
  const image = preview.locator('[data-part="active-product-image"]');
  const imageRadius = await image.evaluate((element) => getComputedStyle(element).borderRadius);
  const previousButton = preview.getByRole("button", {
    name: "Imagem anterior do produto",
  });
  const nextButton = preview.getByRole("button", {
    name: "Próxima imagem do produto",
  });
  const previewBox = await preview.boundingBox();
  if (!previewBox || !imageBox) {
    throw new Error("Product image must fill the preview width");
  }
  expect(Math.abs(previewBox.width - imageBox.width)).toBeLessThanOrEqual(
    IMAGE_WIDTH_TOLERANCE_IN_PIXELS,
  );
  await expect(artworkContainer).toHaveCSS("border-radius", imageRadius);
  await expect(artworkContainer).toHaveCSS("overflow", "hidden");
  const previousBox = await previousButton.boundingBox();
  const nextBox = await nextButton.boundingBox();
  if (!imageBox || !previousBox || !nextBox) {
    throw new Error("Product image arrows must be visible");
  }
  expect(previousBox.x).toBeLessThan(nextBox.x);
  const imageCenter = imageBox.y + imageBox.height / IMAGE_CENTER_DIVISOR;
  const previousButtonCenter = previousBox.y + previousBox.height / IMAGE_CENTER_DIVISOR;
  const nextButtonCenter = nextBox.y + nextBox.height / IMAGE_CENTER_DIVISOR;
  expect(Math.abs(imageCenter - previousButtonCenter)).toBeLessThanOrEqual(
    IMAGE_CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS,
  );
  expect(Math.abs(imageCenter - nextButtonCenter)).toBeLessThanOrEqual(
    IMAGE_CENTER_ALIGNMENT_TOLERANCE_IN_PIXELS,
  );
});

test("product image controls navigate alternate product images", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/products/kit-festa-luxo-meninas", async (route) => {
    await route.fulfill({
      json: {
        product: {
          categoryId: "aniversario",
          description: "Product description.",
          differential: "Product differential.",
          dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
          finishing: "Product finish.",
          id: "girlsLuxuryKit",
          images: [
            {
              alt: "Caixa de luxo com laço dourado e tags personalizadas",
              src: "/assets/products/01-girls-luxury-kit.svg",
            },
            {
              alt: "Sacolinhas personalizadas em rosa",
              src: "/assets/products/02-girls-bags.svg",
            },
            {
              alt: "Caixinhas personalizadas para lembrancinhas",
              src: "/assets/products/15-small-boxes.svg",
            },
          ],
          includes: "Product contents.",
          isFeatured: false,
          pagePath: "/produtos/kit-festa-luxo-meninas",
          pieceMix: null,
          piecePriceInReais: 5.5,
          routeSlug: "kit-festa-luxo-meninas",
          title: "Kit Festa Luxo 3D",
          weightInGramsPerPiece: 55,
        },
      },
    });
  });
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const preview = page.getByRole("group", { name: "Prévia do kit" });
  await expect(preview).toHaveAttribute("data-images", /Sacolinhas personalizadas/u);
  const image = preview.locator('[data-part="active-product-image"]');
  const nextImage = preview.locator('[data-part="product-image-next"]');
  const previousButton = preview.getByRole("button", {
    name: "Imagem anterior do produto",
  });
  const nextButton = preview.getByRole("button", {
    name: "Próxima imagem do produto",
  });
  await expect(image).toHaveCSS(
    "transition-duration",
    `${PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS / MILLISECONDS_PER_SECOND}s`,
  );
  await expect(nextImage).toHaveCSS(
    "transition-duration",
    `${PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS / MILLISECONDS_PER_SECOND}s`,
  );
  await expect(nextButton).toBeVisible();
  await expect(previousButton).toBeEnabled();
  await expect(nextButton).toBeEnabled();
  const fiftyPieceOption = page.getByRole("radio", { name: "50 peças" });
  await fiftyPieceOption.locator("xpath=..").click();
  await expect(fiftyPieceOption).toBeChecked();
  await page.getByLabel("Nome").fill("Helena");
  await page.getByLabel("Idade").fill("5 anos");
  const originalQuantity = preview.locator(
    '[data-part="product-art-live"] [data-part="product-art-quantity"]',
  );
  await expect(originalQuantity).toHaveText("50");
  const originalQuantityColor = await originalQuantity.evaluate(
    (quantity) => getComputedStyle(quantity).fill,
  );
  const originalPersonalizationCard = preview.locator(
    '[data-part="product-art-live"] [data-part="personalization-label-card"]',
  );
  const originalCardColors = await originalPersonalizationCard.evaluate((card) => {
    const styles = getComputedStyle(card);
    return { fill: styles.fill, stroke: styles.stroke };
  });
  const originalNameColor = await preview
    .locator('[data-part="product-art-live"] [data-part="personalization-art-name"]')
    .evaluate((name) => getComputedStyle(name).fill);
  const originalAgeColor = await preview
    .locator('[data-part="product-art-live"] [data-part="personalization-art-age"]')
    .evaluate((age) => getComputedStyle(age).fill);
  const originalLabelTransform = await preview
    .locator('[data-part="product-art-live"] [data-part="product-art-label"]')
    .getAttribute("data-art-transform");
  const galleryArt = preview.locator('[data-part="product-gallery-art"]');
  await expect(galleryArt).toBeHidden();
  await nextButton.click();
  await expect(image).toHaveAttribute("alt", "Sacolinhas personalizadas em rosa");
  await expect(image).toHaveAttribute("src", /02-girls-bags\.svg/u);
  await expect(galleryArt).toBeVisible();
  const galleryQuantity = galleryArt.locator('[data-part="product-art-quantity"]');
  const galleryName = galleryArt.locator('[data-part="personalization-art-name"]');
  const galleryAge = galleryArt.locator('[data-part="personalization-art-age"]');
  await expect(galleryQuantity).toHaveText("50");
  await expect(galleryQuantity).toHaveCSS("fill", originalQuantityColor);
  await expect(galleryName).toHaveText("Helena");
  await expect(galleryAge).toHaveText("5 anos");
  const personalizationCard = galleryArt.locator('[data-part="personalization-label-card"]');
  await expect(personalizationCard).toHaveAttribute("fill", "var(--color-neutral-110)");
  await expect(personalizationCard).toHaveAttribute("width", "84");
  await expect(personalizationCard).toHaveAttribute("height", "44");
  await expect(galleryArt.locator('[data-part="product-art-label"]')).toHaveAttribute(
    "transform",
    originalLabelTransform,
  );
  await expect
    .poll(() =>
      personalizationCard.evaluate((card) => {
        const styles = getComputedStyle(card);
        return { fill: styles.fill, stroke: styles.stroke };
      }),
    )
    .toEqual(originalCardColors);
  await expect
    .poll(() => galleryName.evaluate((name) => getComputedStyle(name).fill))
    .toBe(originalNameColor);
  await expect
    .poll(() => galleryAge.evaluate((age) => getComputedStyle(age).fill))
    .toBe(originalAgeColor);
  await expect(galleryArt).toHaveCSS("z-index", "3");
  await expect(nextButton).toBeEnabled();
  await nextButton.click();
  await expect(image).toHaveAttribute("alt", "Caixinhas personalizadas para lembrancinhas");
  await expect(galleryQuantity).toHaveText("50");
  await expect(galleryName).toHaveText("Helena");
  await expect(galleryAge).toHaveText("5 anos");
  const galleryQuantityColor = await galleryQuantity.evaluate(
    (quantity) => getComputedStyle(quantity).fill,
  );
  expect(galleryQuantityColor).toBe(originalQuantityColor);
  await previousButton.click();
  await expect(image).toHaveAttribute("alt", "Sacolinhas personalizadas em rosa");
  await expect(galleryName).toHaveText("Helena");
  await expect(galleryAge).toHaveText("5 anos");
  await previousButton.click();
  await expect(image).toHaveAttribute(
    "alt",
    "Caixa de luxo com laço dourado e tags personalizadas",
  );
  await expect(nextButton).toBeEnabled();
  await previousButton.click();
  await expect(image).toHaveAttribute("alt", "Caixinhas personalizadas para lembrancinhas");
  await expect(previousButton).toBeEnabled();
  await expect(galleryQuantity).toHaveText("50");
  await expect(galleryName).toHaveText("Helena");
  await expect(galleryAge).toHaveText("5 anos");
});

test("product image gallery stays available when the Worker API is unavailable", async ({
  page,
}) => {
  await page.route("**/api/products/kit-festa-aventura-meninos", async (route) => {
    await route.fulfill({ status: 404 });
  });
  await page.goto("/produtos/kit-festa-aventura-meninos");
  const preview = page.getByRole("group", { name: "Prévia do kit" });
  const activeImage = preview.locator('[data-part="active-product-image"]');
  const nextButton = page.getByRole("button", { name: "Próxima imagem do produto" });
  await expect(nextButton).toBeVisible();
  await expect(preview).toHaveAttribute("data-images", /04-boys-combo\.svg/u);
  await nextButton.click();
  await expect(activeImage).toHaveAttribute("src", /09-super-kit\.svg/u);
});

test("clicking the product preview does not add an art editor", async ({ page }) => {
  await page.goto("/produtos/kit-festa-aventura-meninos");
  const preview = page.getByRole("group", { name: "Prévia do kit" });
  await preview.click();
  await expect(preview.locator('[data-part="art-pencil"], [data-part="art-write"]')).toHaveCount(0);
});

test("product detail WhatsApp order includes the filled personalization fields", async ({
  page,
}) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const productOrder = page.getByRole("main").getByRole("link", { name: "Pedir no WhatsApp" });
  await expect(productOrder).toBeVisible();
  await expect(productOrder).toHaveAttribute("target", "_blank");
  await page.getByLabel("Nome").fill("Helena");
  await page.getByLabel("Idade").fill("5 anos");
  await page.getByRole("radio", { name: "Menina" }).press("Space");
  await page.getByLabel("Data do evento").fill("02062027");
  await page.getByLabel("Observações").fill("Borboletas e laço rosa");
  const quantity = page.getByRole("radio", { name: "50 peças" });
  await quantity.locator("xpath=..").click();
  const coupon = page.locator('[data-scope="page"]').getByLabel("Cupom");
  await coupon.fill("bemvindo");
  const postalCode = page.locator('[data-scope="page"]').getByLabel("CEP");
  await postalCode.fill("49010000");
  let message = "";
  await page.locator('[data-scope="page"]').getByRole("button", { name: "Aplicar" }).click();
  await expect(page.locator('[data-scope="page"] .coupon-status')).toContainText("Cupom aplicado");
  await page
    .locator('[data-part="freight-page"]')
    .getByRole("button", { name: "Calcular frete" })
    .click();
  await expect(page.locator('[data-part="freight-page"]').getByRole("status")).toContainText(
    "Sergipe",
  );
  await productOrder.click();
  const orderUrl = await productOrder.getAttribute("href");
  message = new URL(orderUrl).searchParams.get("text") || "";
  expect(message).toContain("Tenho interesse em Kit Festa Luxo 3D e gostaria de fazer um pedido");
  expect(message).toContain("Nome: Helena");
  expect(message).toContain("Idade: 5 anos");
  expect(message).toContain("Gênero: Menina");
  expect(message).toContain("Data do evento: 02/06/2027");
  expect(message).toContain("Quantidade de peças: 50");
  expect(message).toContain("Observações: Borboletas e laço rosa");
  expect(message).toContain("Cupom: BEMVINDO");
  expect(message).toContain("CEP: 49010-000");
  expect(message).not.toContain("R$");
  const standardOrderLinks = page.locator("[data-order='whatsapp']");
  for (const orderLink of await standardOrderLinks.all()) {
    const standardMessage = new URL(await orderLink.getAttribute("href")).searchParams.get("text");
    expect(standardMessage).toBe(message);
  }
  await page.goto("/catalogo");
  await expect(page.getByRole("link", { name: "Compartilhar" }).first()).toBeVisible();
});

test("catalog product images and prices hydrate from the Worker API", async ({ page }) => {
  await page.route("**/api/products", async (route) => {
    await route.fulfill({
      json: {
        products: [
          {
            categoryId: "aniversario",
            description: "Product description.",
            differential: "Product differential.",
            dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
            finishing: "Product finish.",
            id: "girlsLuxuryKit",
            images: [
              {
                alt: "Imagem atualizada do kit de luxo",
                src: "/assets/products/02-girls-bags.svg",
              },
            ],
            includes: "Product contents.",
            isFeatured: false,
            pagePath: "/produtos/kit-festa-luxo-meninas",
            pieceMix: null,
            piecePriceInReais: 12,
            routeSlug: "kit-festa-luxo-meninas",
            title: "Kit Festa Luxo 3D",
            weightInGramsPerPiece: 55,
          },
        ],
      },
    });
  });
  await page.goto("/catalogo");
  const card = page.locator('[data-part="girls-luxury-kit"]');
  await expect(card.locator("img.product-art")).toHaveAttribute(
    "alt",
    "Imagem atualizada do kit de luxo",
  );
  await expect(card.locator("img.product-art")).toHaveAttribute("src", /02-girls-bags\.svg/u);
  await expect(card.locator('[data-product-id="girlsLuxuryKit"]')).toHaveAttribute(
    "data-base-piece-price",
    "12",
  );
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
