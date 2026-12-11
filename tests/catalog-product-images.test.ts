import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { productImageSourceProblems } from "#source/checks/product-image-rules.ts";

test("catalog gets image URLs from product API records", () => {
  const shop = readFileSync(join(process.cwd(), "src/scripts/shop-products.ts"), "utf8");
  expect(shop).toContain("product.images[0]");
  expect(shop).toContain("getProductsFromApi");
  expect(productImageSourceProblems(process.cwd())).toEqual([]);
});
