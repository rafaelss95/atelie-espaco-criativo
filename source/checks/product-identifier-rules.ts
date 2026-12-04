import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { productRouteSlugById } from "#source/products.ts";

const PRODUCT_PAGE_FOLDER = join("src", "pages", "produtos");

export function productIdentifierProblems(root: string): readonly string[] {
  const productsPath = join(root, "source", "products.ts");
  const pricingPath = join(root, "source", "product-pricing.ts");
  if (!existsSync(productsPath) || !existsSync(pricingPath)) {
    return [];
  }
  const problems: string[] = [];
  if (!readFileSync(pricingPath, "utf8").includes("piecePriceByProductId")) {
    problems.push("product-pricing.ts must price products by English product id");
  }
  if (!readFileSync(productsPath, "utf8").includes("productRouteSlugById")) {
    problems.push("products.ts must map English product ids to public route slugs");
  }
  const catalogPath = join(root, "src", "pages", "catalogo.astro");
  if (!existsSync(catalogPath)) {
    return problems;
  }
  const catalog = readFileSync(catalogPath, "utf8");
  if (catalog.includes('data-part="cofrinho"')) {
    problems.push("catalogo.astro must use data-part piggy-bank instead of cofrinho");
  }
  if (
    !catalog.includes('data-part="piggy-bank"') ||
    !catalog.includes('data-part="coloring-kit"')
  ) {
    problems.push("catalogo.astro must list piggy bank and coloring kit cards");
  }
  const productFolder = join(root, PRODUCT_PAGE_FOLDER);
  if (!existsSync(productFolder)) {
    return problems;
  }
  for (const routeSlug of Object.values(productRouteSlugById)) {
    const pagePath = join(productFolder, `${routeSlug}.astro`);
    if (!existsSync(pagePath)) {
      continue;
    }
    if (!readFileSync(pagePath, "utf8").includes("piecePriceByProductId")) {
      problems.push(`${routeSlug}.astro must read piecePriceByProductId`);
    }
  }
  return problems;
}
