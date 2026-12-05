import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { productRouteSlugById } from "#source/products.ts";

const PRODUCT_PAGE_FOLDER = join("src", "pages", "produtos");
const productRouteSlugs = new Set<string>(Object.values(productRouteSlugById));

export function pricingProblems(root: string): string[] {
  const problems: string[] = [];
  const productFolder = join(root, PRODUCT_PAGE_FOLDER);
  if (!existsSync(productFolder)) {
    return problems;
  }
  for (const fileName of readdirSync(productFolder)) {
    if (!isAstroFile(fileName)) {
      continue;
    }
    const slug = fileName.replace(/\.astro$/, "");
    if (!productRouteSlugs.has(slug)) {
      continue;
    }
    const text = readFileSync(join(productFolder, fileName), "utf8");
    if (!text.includes("ProductPagePriceOffer")) {
      problems.push(`${fileName} must render ProductPagePriceOffer for per-piece pricing`);
    }
    if (!text.includes("ProductUnitsFieldset")) {
      problems.push(`${fileName} must render ProductUnitsFieldset for piece packs`);
    }
    if (text.includes("copy.text.priceFromWord")) {
      problems.push(`${fileName} must not keep de/por price markup`);
    }
    if (!text.includes("piecePriceByProductId")) {
      problems.push(`${fileName} must read piecePriceByProductId`);
    }
  }
  const catalogPath = join(root, "src", "pages", "catalogo.astro");
  if (existsSync(catalogPath)) {
    const catalog = readFileSync(catalogPath, "utf8");
    if (catalog.includes("copy.text.priceFromWord")) {
      problems.push("catalogo.astro must not keep de/por price markup");
    }
    if (!catalog.includes("piecePriceByProductId")) {
      problems.push("catalogo.astro must read piecePriceByProductId");
    }
  }
  const shopPath = join(root, "src", "scripts", "shop.ts");
  if (existsSync(shopPath)) {
    const shop = readFileSync(shopPath, "utf8");
    if (!shop.includes("syncProductPiecePrices")) {
      problems.push("shop.ts must sync per-piece totals on product pages and catalog cards");
    }
    if (!shop.includes("unit * pieces * (item.quantity")) {
      problems.push("shop.ts line totals must multiply per-piece price by piece count");
    }
  }
  return problems;
}
