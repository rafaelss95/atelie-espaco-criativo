import { expect, test } from "vitest";
import { productIdForRouteSlug, productPagePath } from "#source/products.ts";

test("maps a known route slug back to its product id", () => {
  expect(productIdForRouteSlug("cofrinho")).toBe("piggyBank");
});

test("returns null for unknown route slugs", () => {
  expect(productIdForRouteSlug("produto-inexistente")).toBeNull();
});

test("builds stable product page paths from product ids", () => {
  expect(productPagePath("piggyBank")).toBe("/produtos/cofrinho.html");
});
