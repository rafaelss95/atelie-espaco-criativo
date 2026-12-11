import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const PRODUCT_PAGE_FOLDER = join("src", "pages", "produtos");
const DYNAMIC_PRODUCT_PAGE = "[slug].astro";
const englishKebabPartPattern = /^[a-z][a-z0-9]*$/u;

export function productIdentifierProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const productFolder = join(root, PRODUCT_PAGE_FOLDER);
  const productPagePath = join(root, PRODUCT_PAGE_FOLDER, DYNAMIC_PRODUCT_PAGE);
  if (existsSync(productFolder)) {
    if (!existsSync(productPagePath)) {
      problems.push(`${PRODUCT_PAGE_FOLDER}/${DYNAMIC_PRODUCT_PAGE} must serve product pages`);
    } else {
      const text = readFileSync(productPagePath, "utf8");
      if (!text.includes('slug: "_modelo"')) {
        problems.push(`${DYNAMIC_PRODUCT_PAGE} must generate one generic product template`);
      }
      if (!text.includes("ProductDetailSection")) {
        problems.push(`${DYNAMIC_PRODUCT_PAGE} must render ProductDetailSection`);
      }
    }
    for (const entry of readdirSync(productFolder, { withFileTypes: true })) {
      if (entry.isFile() && isAstroFile(entry.name) && entry.name !== DYNAMIC_PRODUCT_PAGE) {
        problems.push(`${join(PRODUCT_PAGE_FOLDER, entry.name)} must use the generic product page`);
      }
    }
  }
  for (const filePath of listFiles(root)) {
    if (isCheckedMarkup(filePath)) {
      const text = readFileSync(filePath, "utf8");
      for (const match of text.matchAll(/data-part=(?:"([^"]*)"|'([^']*)')/gu)) {
        const value = match[1] ?? match[2] ?? "";
        problems.push(...dataPartValueProblems(filePath, value));
      }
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
