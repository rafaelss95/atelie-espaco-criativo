import { expect, test } from "vitest";
import { boardColorProblems } from "#source/checks/board-color-rules.ts";

test("board color tokens and dark overrides stay in site.css", () => {
  const problems = boardColorProblems(process.cwd());
  expect(problems).toEqual([]);
});
