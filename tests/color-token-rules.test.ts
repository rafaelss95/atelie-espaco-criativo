import { expect, test } from "vitest";
import { colorTokenProblems } from "#source/checks/color-token-rules.ts";

test("site.css uses semantic color tokens instead of legacy color-token names", () => {
  const problems = colorTokenProblems(process.cwd());
  expect(problems).toEqual([]);
});
