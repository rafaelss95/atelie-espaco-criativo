import { expect, test } from "vitest";
import { catalogProblems } from "#source/checks/catalog-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("flags catalog pages without an API grid or template", () => {
  const root = writeTree({
    "src/pages/catalogo.astro": "<main></main>\n",
    "src/scripts/shop-products.ts": "export {};\n",
  });
  const problems = catalogProblems(root);
  expect(problems).toContain("src/pages/catalogo.astro must render the API-backed product grid");
  expect(problems).toContain(
    "src/pages/catalogo.astro must provide a product card template for API records",
  );
});

test("requires products and images to come from the API", () => {
  const root = writeTree({
    "src/pages/catalogo.astro":
      '<div data-part="products-grid"></div>\n<template data-part="product-card-template"></template>\n',
    "src/scripts/shop-products.ts": "getProductsFromApi(); product.images;\n",
  });
  const problems = catalogProblems(root);
  expect(problems).toEqual([]);
});

test("accepts this repository", () => {
  expect(catalogProblems(process.cwd())).toEqual([]);
});
