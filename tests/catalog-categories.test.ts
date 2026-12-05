import { expect, test } from "vitest";
import {
  CatalogCategoryId,
  catalogCategories,
  catalogCategoryByProductId,
} from "#source/catalog-categories.ts";

const expectedKeepsakesProductCount = 9;

test("keepsakes category exposes the bow emoji filter label", () => {
  const keepsakes = catalogCategories.find(
    (category) => category.filterId === CatalogCategoryId.Keepsakes,
  );
  expect(keepsakes?.label).toBe("🎀 Lembrancinhas");
});

test("keepsakes catalog cards map to the keepsakes filter id", () => {
  const keepsakesProductCount = Object.values(catalogCategoryByProductId).filter(
    (categoryId) => categoryId === CatalogCategoryId.Keepsakes,
  ).length;
  expect(keepsakesProductCount).toBe(expectedKeepsakesProductCount);
});
