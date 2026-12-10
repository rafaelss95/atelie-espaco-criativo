import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function pricingProblems(root: string): string[] {
  const problems: string[] = [];
  const productComponentPath = join(root, "src", "components", "ProductDetailSection.astro");
  if (existsSync(productComponentPath)) {
    const productComponent = readFileSync(productComponentPath, "utf8");
    if (!productComponent.includes("ProductPriceOffer")) {
      problems.push(
        "ProductDetailSection.astro must render ProductPriceOffer for per-piece pricing",
      );
    }
    if (!productComponent.includes("ProductUnitsFieldset")) {
      problems.push("ProductDetailSection.astro must render ProductUnitsFieldset for piece packs");
    }
    if (productComponent.includes("copy.text.priceFromWord")) {
      problems.push("ProductDetailSection.astro must not keep de/por price markup");
    }
  }
  const catalogPath = join(root, "src", "pages", "catalogo.astro");
  if (existsSync(catalogPath)) {
    const catalog = readFileSync(catalogPath, "utf8");
    if (catalog.includes("copy.text.priceFromWord")) {
      problems.push("catalogo.astro must not keep de/por price markup");
    }
    if (!catalog.includes('data-part="product-price"')) {
      problems.push("catalogo.astro must include a product price slot");
    }
  }
  const shopPath = join(root, "src", "scripts", "shop.ts");
  if (existsSync(shopPath)) {
    const shop = readFileSync(shopPath, "utf8");
    if (!shop.includes("syncProductPiecePrices")) {
      problems.push("shop.ts must sync per-piece totals on product pages and catalog cards");
    }
    if (!shop.includes("product.piecePriceInReais")) {
      problems.push("shop.ts must hydrate catalog prices from the product API");
    }
    if (!shop.includes("unit * pieces * (item.quantity")) {
      problems.push("shop.ts line totals must multiply per-piece price by piece count");
    }
  }
  return problems;
}
