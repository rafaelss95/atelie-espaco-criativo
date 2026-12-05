import { describe, expect, test } from "vitest";
import { disabledMarkupProblems } from "#source/checks/disabled-markup-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

describe("disabled markup rules", () => {
  test("rejects hardcoded disabled attributes in astro pages", () => {
    const root = writeTree({
      "src/components/Sample.astro": '<button disabled type="button"></button>\n',
    });
    expect(disabledMarkupProblems(root).length).toBeGreaterThan(0);
  });
  test("rejects hardcoded aria-disabled attributes", () => {
    const root = writeTree({
      "src/components/Sample.astro": '<button aria-disabled="true" type="button"></button>\n',
    });
    expect(disabledMarkupProblems(root).length).toBeGreaterThan(0);
  });
  test("allows controls without hardcoded disabled state", () => {
    const root = writeTree({
      "src/components/Sample.astro": '<button type="button"></button>\n',
    });
    expect(disabledMarkupProblems(root)).toEqual([]);
  });
});
