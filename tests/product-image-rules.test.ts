import { expect, test } from "vitest";
import { productImageSourceProblems } from "#source/checks/product-image-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("requires product images to be represented in the D1 migration", () => {
  const root = writeTree({
    "migrations/0002_create_products.sql": "CREATE TABLE products (id TEXT PRIMARY KEY);",
    "source/product-repository.ts": "export type ProductRecord = {};",
    "src/pages/catalogo.astro": '<img class="product-art" />',
  });
  expect(productImageSourceProblems(root)).toContain(
    "product database migration must store product images",
  );
});

test("accepts API-provided product artwork", () => {
  expect(productImageSourceProblems(process.cwd())).toEqual([]);
});
