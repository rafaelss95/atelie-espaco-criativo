import { expect, test } from "vitest";
import { catalogProductCardCount } from "#source/catalog.ts";
import { catalogProblems } from "#source/checks/catalog-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("flags catalog pages without the dynamic product count", () => {
  const cards = Array.from(
    { length: catalogProductCardCount },
    () => '<article class="product-card"></article>',
  ).join("\n");
  const root = writeTree({
    "src/pages/catalogo.astro": `${cards}\ncopy.text.allProductsFilterCount\n`,
  });
  const problems = catalogProblems(root);
  expect(problems).toContain(
    "src/pages/catalogo.astro must show the dynamic catalog filter product count",
  );
  expect(problems).toContain(
    "src/pages/catalogo.astro must import catalogProductCardCount from source/catalog.ts",
  );
});

test("detects incorrect product card totals and order", () => {
  const root = writeTree({
    "src/pages/catalogo.astro": [
      '<article class="product-card" data-part="instagram-filters"></article>',
      '<article class="product-card" data-part="party-favors"></article>',
      "allFilterLabelWithCount count: catalogProductCardCount catalogProductCardCount",
      "",
    ].join("\n"),
  });
  const problems = catalogProblems(root);
  expect(problems).toContain(
    `src/pages/catalogo.astro lists 2 product cards but catalogProductCardCount is ${catalogProductCardCount}`,
  );
  expect(problems).toContain(
    "src/pages/catalogo.astro product card order must match catalogProductCardDataParts (instagram-filters last)",
  );
});

test("accepts this repository", () => {
  expect(catalogProblems(process.cwd())).toEqual([]);
});
