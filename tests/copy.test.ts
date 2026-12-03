import { expect, test } from "vitest";
import { copy } from "#source/copy.ts";
import { numberTen, numberTwenty } from "#source/numbers.ts";

test("keeps the shopper facing copy in one module", () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(numberTen);
  expect(copy.pages.home.canonical.startsWith("https://")).toBe(true);
  expect(copy.pages.catalog.title.length).toBeGreaterThan(numberTen);
  expect(Object.keys(copy.text).length).toBeGreaterThan(numberTwenty);
});
