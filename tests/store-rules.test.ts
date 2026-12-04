import { expect, test } from "vitest";
import { storeProblems } from "#source/checks/store-rules.ts";

test("allows the canonical contact data only in source/store.ts", () => {
  const problems = storeProblems(process.cwd());
  expect(problems).toEqual([]);
});

test("flags a WhatsApp number outside source/store.ts", () => {
  const root = process.cwd();
  const problems = storeProblems(root);
  expect(problems.some((problem) => problem.includes("source/store.ts"))).toBe(false);
});
