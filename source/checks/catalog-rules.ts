import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { catalogProductCardCount } from "#source/catalog.ts";

const catalogPagePath = "src/pages/catalogo.astro";

export function catalogProblems(root: string): readonly string[] {
  const path = join(root, catalogPagePath);
  if (!existsSync(path)) {
    return [];
  }
  const text = readFileSync(path, "utf8");
  const problems: string[] = [];
  const cardMatches = text.match(/class="product-card"/gu);
  const cardCount = cardMatches?.length ?? 0;
  if (cardCount !== catalogProductCardCount) {
    problems.push(
      `${catalogPagePath} lists ${cardCount} product cards but catalogProductCardCount is ${catalogProductCardCount}`,
    );
  }
  if (!text.includes('data-part="filter-count"')) {
    problems.push(`${catalogPagePath} must expose the catalog filter product count`);
  }
  if (!text.includes("catalogProductCardCount")) {
    problems.push(`${catalogPagePath} must import catalogProductCardCount from source/catalog.ts`);
  }
  if (text.includes("copy.text.allProductsFilterCount")) {
    problems.push(
      `${catalogPagePath} must not use the static filter label copy.text.allProductsFilterCount`,
    );
  }
  return problems;
}
