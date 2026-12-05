import { expect, test } from "vitest";
import { copy } from "#source/copy.ts";

const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;

test("keeps the shopper facing copy in one module", () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(copy.pages.home.canonical.startsWith("https://")).toBe(true);
  expect(copy.pages.catalog.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(Object.keys(copy.text).length).toBeGreaterThan(MINIMUM_COPY_KEY_COUNT);
});
