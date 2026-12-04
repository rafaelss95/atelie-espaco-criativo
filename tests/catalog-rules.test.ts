import { expect, test } from "vitest";
import { catalogProblems } from "#source/checks/catalog-rules.ts";

test("catalog filter count stays aligned with product cards", () => {
  expect(catalogProblems(process.cwd())).toEqual([]);
});
