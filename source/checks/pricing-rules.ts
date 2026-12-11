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
    const productsPath = join(root, "src", "scripts", "shop-products.ts");
    const pricingPath = join(root, "src", "scripts", "shop-pricing.ts");
    const products = existsSync(productsPath) ? readFileSync(productsPath, "utf8") : "";
    const pricing = existsSync(pricingPath) ? readFileSync(pricingPath, "utf8") : "";
    if (!pricing.includes("syncProductPiecePrices")) {
      problems.push("shop pricing must sync per-piece totals on product pages and catalog cards");
    }
    if (!products.includes("product.piecePriceInReais")) {
      problems.push("shop products must hydrate catalog prices from the product API");
    }
    if (!pricing.includes("unit * pieces * (item.quantity")) {
      problems.push("shop pricing must multiply per-piece price by piece count");
    }
  }
  return problems;
}
