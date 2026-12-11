import { describe, expect, test } from "vitest";
import { experienceProblems } from "#source/checks/experience-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

describe("experience guardrails", () => {
  test("keeps the requested interaction contracts intact", () => {
    expect(experienceProblems(repositoryRoot())).toEqual([]);
  });
});
