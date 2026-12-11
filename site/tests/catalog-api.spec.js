const { expect, test } = require("@playwright/test");

test("renders catalog products from the product API", async ({ page }) => {
  await page.route("**/api/products", (route) =>
    route.fulfill({
      json: {
        products: [
          {
            categoryId: "lembrancinhas",
            description: "A product managed in the database.",
            differential: "A database product detail.",
            dimensionsInCentimeters: { height: 12, length: 8, width: 1 },
            finishing: "A database finish.",
            id: "databaseProduct",
            images: [
              {
                alt: "Database product illustration",
                src: "/assets/products/15-small-boxes.svg",
              },
            ],
            includes: "A database product inclusion.",
            isFeatured: false,
            pagePath: "/produtos/database-product",
            pieceMix: null,
            piecePriceInReais: 5.5,
            routeSlug: "database-product",
            title: "Database Product",
            weightInGramsPerPiece: 22,
          },
        ],
      },
    }),
  );
  await page.goto("/catalogo");
  await expect(page.getByRole("link", { name: "Database Product" })).toBeVisible();
  await expect(page.locator("[data-part='products-grid']").getByRole("article")).toHaveCount(1);
  await expect(page.getByText("A product managed in the database.")).toBeVisible();
  await expect(page.locator("[data-part='product-price']")).toContainText("R$ 5,23 por peça");
});

test("hydrates product page copy and price from the product API", async ({ page }) => {
  await page.route("**/api/products", (route) =>
    route.fulfill({
      json: {
        products: [
          {
            categoryId: "aniversario",
            description: "Description provided by the product database.",
            differential: "Differential provided by the product database.",
            dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
            finishing: "Finish provided by the product database.",
            id: "girlsLuxuryKit",
            images: [
              {
                alt: "Database product image",
                src: "/assets/products/01-girls-luxury-kit.svg",
              },
              {
                alt: "Database product alternate image",
                src: "/assets/products/02-girls-bags.svg",
              },
              {
                alt: "Database product detail image",
                src: "/assets/products/05-baptism-kit.svg",
              },
            ],
            includes: "Contents provided by the product database.",
            isFeatured: false,
            pagePath: "/produtos/kit-festa-luxo-meninas",
            pieceMix: null,
            piecePriceInReais: 12,
            routeSlug: "kit-festa-luxo-meninas",
            title: "Database managed product title",
            weightInGramsPerPiece: 55,
          },
        ],
      },
    }),
  );
  await page.goto("/produtos/kit-festa-luxo-meninas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Database managed product title",
  );
  await expect(page.getByText("Description provided by the product database.")).toBeVisible();
  await expect(page.locator("[data-part='price'][data-strike]")).toHaveText("R$ 12,00");
  await expect(page.locator("[data-part='price']").nth(1)).toHaveText("R$ 11,40");
  await expect(page.getByText("Contents provided by the product database.")).toBeVisible();
});
