import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { listFiles } from "#source/checks/files.ts";
import { productRouteSlugById } from "#source/products.ts";

const PRODUCT_PAGE_FOLDER = join("src", "pages", "produtos");
const englishKebabPartPattern = /^[a-z][a-z0-9]*$/u;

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
  for (const filePath of listFiles(root)) {
    if (!isCheckedMarkup(filePath)) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    for (const match of text.matchAll(/data-part=(?:"([^"]*)"|'([^']*)')/gu)) {
      const value = match[1] ?? match[2] ?? "";
      problems.push(...dataPartValueProblems(filePath, value));
    }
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

function dataPartValueProblems(filePath: string, value: string): readonly string[] {
  if (value.length === 0) {
    return [`${filePath} must not use an empty data-part`];
  }
  if (value.includes("$") || value.includes("{") || value.includes("}")) {
    return [];
  }
  for (const segment of value.split("-")) {
    if (!englishKebabPartPattern.test(segment)) {
      return [`${filePath} must use English kebab-case data-part values`];
    }
  }
  return [];
}

function isCheckedMarkup(filePath: string): boolean {
  return filePath.includes("/src/pages/") || filePath.endsWith("/src/scripts/shop.ts");
}
