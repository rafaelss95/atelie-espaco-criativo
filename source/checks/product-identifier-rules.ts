import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const PRODUCT_PAGE_FOLDER = join("src", "pages", "produtos");
const DYNAMIC_PRODUCT_PAGE = "[slug].astro";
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
  problems.push(...productPageRouteProblems(root));
  return problems;
}

function productPageRouteProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const productFolder = join(root, PRODUCT_PAGE_FOLDER);
  if (!existsSync(productFolder)) {
    problems.push(`${PRODUCT_PAGE_FOLDER} is missing`);
    return problems;
  }
  const dynamicPagePath = join(productFolder, DYNAMIC_PRODUCT_PAGE);
  if (!existsSync(dynamicPagePath)) {
    problems.push(`${PRODUCT_PAGE_FOLDER}/${DYNAMIC_PRODUCT_PAGE} must serve all product pages`);
  }
  const entries = readdirSync(productFolder, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !isAstroFile(entry.name)) {
      continue;
    }
    if (entry.name === DYNAMIC_PRODUCT_PAGE) {
      const text = readFileSync(dynamicPagePath, "utf8");
      if (!text.includes("getStaticPaths") || !text.includes("productRouteSlugById")) {
        problems.push(`${DYNAMIC_PRODUCT_PAGE} must build paths from productRouteSlugById`);
      }
      if (!text.includes("ProductDetailSection")) {
        problems.push(`${DYNAMIC_PRODUCT_PAGE} must render ProductDetailSection`);
      }
      continue;
    }
    problems.push(
      `${join(PRODUCT_PAGE_FOLDER, entry.name)} must not publish a single product; use ${DYNAMIC_PRODUCT_PAGE}`,
    );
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
