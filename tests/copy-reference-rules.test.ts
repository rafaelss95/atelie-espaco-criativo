import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  copyReferenceProblems,
  copyTextKeysFromSource,
} from "#source/checks/copy-reference-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

const minimumCopyTextKeyCount = 600;

describe("copy reference rules", () => {
  test("reads text keys from copySource", () => {
    const keys = copyTextKeysFromSource(
      readFileSync(join(repositoryRoot(), "source", "copy.ts"), "utf8"),
    );
    expect(keys.size).toBeGreaterThan(minimumCopyTextKeyCount);
    expect(keys.has("cartItemCopyHtml")).toBe(true);
  });
  test("reports missing text keys referenced from pages", () => {
    const root = mkdtempSync(join(tmpdir(), "copy-reference-"));
    const missingRef = ["copy", "text", "missingKey"].join(".");
    mkdirSync(join(root, "source"), { recursive: true });
    mkdirSync(join(root, "src", "pages"), { recursive: true });
    writeFileSync(
      join(root, "source", "copy.ts"),
      [
        "const copySource = {",
        "  pages: {},",
        "  text: {",
        "    keptKey: 'x',",
        "  },",
        "} satisfies { pages: Record<string, unknown>; text: Record<string, string> };",
        "",
      ].join("\n"),
    );
    writeFileSync(join(root, "src", "pages", "home.astro"), `{${missingRef}}\n`);
    expect(copyReferenceProblems(root).some((problem) => problem.includes("missingKey"))).toBe(
      true,
    );
  });
  test("accepts this repository", () => {
    expect(copyReferenceProblems(repositoryRoot())).toEqual([]);
  });
});
