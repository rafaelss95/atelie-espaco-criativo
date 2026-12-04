import { expect, test } from "vitest";
import { catalogProductCardCount } from "#source/catalog.ts";
import {
  productImageBuildProblems,
  productImageSourceProblems,
} from "#source/checks/product-image-rules.ts";
import { productImageAssetById } from "#source/product-images.ts";

test("product image registry stays aligned with the catalog", () => {
  expect(Object.keys(productImageAssetById).length).toBe(catalogProductCardCount);
  expect(productImageSourceProblems(process.cwd())).toEqual([]);
});

test("built catalog artwork exists after a production build", () => {
  const distRoot = new URL("../dist", import.meta.url).pathname;
  expect(productImageBuildProblems(distRoot)).toEqual([]);
});
