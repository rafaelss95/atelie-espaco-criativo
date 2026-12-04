import { expect, test } from "vitest";
import { booleanPrefixProblems } from "#source/checks/boolean-prefix-rules.ts";

const filePath = "sample.ts";

test("flags boolean names without an approved prefix", () => {
  const source = ["const enabled = true;", ""].join("\n");
  expect(booleanPrefixProblems(filePath, source)).toEqual([
    `${filePath} names the boolean enabled without an is, has, can, or should prefix`,
  ]);
});

test("allows boolean names with an approved prefix", () => {
  const source = ["const isMenuOpen = true;", ""].join("\n");
  expect(booleanPrefixProblems(filePath, source)).toEqual([]);
});
