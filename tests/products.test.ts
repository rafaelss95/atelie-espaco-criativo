import { expect, test } from "vitest";
import { productCanonicalPagePath, productPagePath } from "#source/products.ts";

test("builds product routes from API-provided slugs", () => {
  expect(productPagePath("item-dinamico")).toBe("/produtos/item-dinamico");
  expect(productCanonicalPagePath("novo-item")).toBe("/produtos/novo-item");
});
