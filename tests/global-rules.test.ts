import { expect, test } from "vitest";
import { globalProblems } from "#source/checks/global-rules.ts";

test("allows approved Astro global escapes", () => {
  expect(globalProblems("src/components/Example.astro", ":global(.fixed-tip[data-in]) {}")).toEqual(
    [],
  );
});

test("rejects an unapproved Astro global escape", () => {
  expect(globalProblems("src/components/Example.astro", ":global(.unknown-widget) {}")).toEqual([
    "src/components/Example.astro:1 :global is not approved for .unknown-widget",
  ]);
});

test("allows nested runtime selectors", () => {
  expect(
    globalProblems(
      "src/components/Example.astro",
      ":global(:root:has(.cart-panel[data-open])) {}\n",
    ),
  ).toEqual([]);
});
