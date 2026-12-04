import { expect, test } from "vitest";
import { controlBorderProblems } from "#source/checks/control-border-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

test("control border tokens and selectors stay in site.css", () => {
  const problems = controlBorderProblems(repositoryRoot());
  expect(problems).toEqual([]);
});
