import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const catalogPagePath = "src/pages/catalogo.astro";

export function catalogProblems(root: string): readonly string[] {
  const path = join(root, catalogPagePath);
  if (!existsSync(path)) {
    return [];
  }
  const text = readFileSync(path, "utf8");
  const problems: string[] = [];
  if (!text.includes('data-part="products-grid"')) {
    problems.push(`${catalogPagePath} must render the API-backed product grid`);
  }
  if (!text.includes('data-part="product-card-template"')) {
    problems.push(`${catalogPagePath} must provide a product card template for API records`);
  }
  if (text.includes("copy.text.allProductsFilterCount")) {
    problems.push(
      `${catalogPagePath} must not use the static filter label copy.text.allProductsFilterCount`,
    );
  }
  const shopPath = join(root, "src", "scripts", "shop-products.ts");
  const shop = existsSync(shopPath) ? readFileSync(shopPath, "utf8") : "";
  if (!shop.includes("getProductsFromApi") || !shop.includes("product.images")) {
    problems.push(`${catalogPagePath} products and images must come from the product API`);
  }
  return problems;
}
