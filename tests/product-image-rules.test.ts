import { expect, test } from "vitest";
import { productImageBuildProblems } from "#source/checks/product-image-rules.ts";
import { productImageAssetById } from "#source/product-images.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("reports missing built product images", () => {
  const root = writeTree({});
  const assetPath = Object.values(productImageAssetById)[0];
  if (assetPath == null) {
    return;
  }
  expect(productImageBuildProblems(root).some((problem) => problem.includes(assetPath))).toBe(true);
});

test("accepts a dist tree that contains product artwork", () => {
  const files: Record<string, string> = {};
  for (const assetPath of Object.values(productImageAssetById)) {
    files[assetPath.replace(/^\//, "")] = "image";
  }
  const root = writeTree(files);
  expect(productImageBuildProblems(root)).toEqual([]);
});
