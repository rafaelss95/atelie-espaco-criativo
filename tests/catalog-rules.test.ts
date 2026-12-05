import { expect, test } from "vitest";
import { catalogProductCardCount } from "#source/catalog.ts";
import { catalogProblems } from "#source/checks/catalog-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("flags catalog pages with the wrong number of product cards", () => {
  const cards = Array.from(
    { length: catalogProductCardCount },
    () => '<article class="product-card"></article>',
  ).join("\n");
  const root = writeTree({
    "src/pages/catalogo.astro": `${cards}\ncopy.text.allProductsFilterCount\n`,
  });
  const problems = catalogProblems(root);
  expect(problems).toContain(
    "src/pages/catalogo.astro must expose the catalog filter product count",
  );
  expect(problems).toContain(
    "src/pages/catalogo.astro must import catalogProductCardCount from source/catalog.ts",
  );
  expect(problems).toContain(
    "src/pages/catalogo.astro must not use the static filter label copy.text.allProductsFilterCount",
  );
});

test("accepts this repository", () => {
  expect(catalogProblems(process.cwd())).toEqual([]);
});
