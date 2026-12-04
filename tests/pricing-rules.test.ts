import { expect, test } from "vitest";
import { pricingProblems } from "#source/checks/pricing-rules.ts";

test("pricing guardrails pass for this repository", () => {
  expect(pricingProblems(process.cwd())).toEqual([]);
});
