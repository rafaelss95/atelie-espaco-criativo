import { describe, expect, test } from "vitest";
import { personalizationThemeProblems } from "#source/checks/personalization-theme-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

describe("personalization theme rules", () => {
  test("ignores trees without the theme resolver module", () => {
    expect(personalizationThemeProblems(writeTree({}))).toEqual([]);
  });
  test("reports structural violations in a minimal theme stack", () => {
    const root = writeTree({
      "source/personalization-preview.ts":
        'import { x } from "#source/personalization-themes.ts";\n',
      "source/personalization-themes.ts":
        'import { y } from "#source/personalization-preview.ts";\nif (label.includes("x")) {}\n',
    });
    const problems = personalizationThemeProblems(root);
    expect(problems).toContain(
      "source/personalization-preview.ts must not import or re-export theme resolution helpers",
    );
    expect(problems).toContain(
      "source/personalization-theme-kind.ts must hold PersonalizationThemeKind",
    );
    expect(problems).toContain(
      "source/personalization-themes.ts must map themes by label or id, not substring matching",
    );
    expect(problems).toContain(
      "source/personalization-themes.ts must build theme lookups from copy labels",
    );
    expect(problems).toContain(
      "source/personalization-themes.ts must import PersonalizationThemeKind from the leaf module",
    );
  });
  test("accepts this repository", () => {
    expect(personalizationThemeProblems(process.cwd())).toEqual([]);
  });
});
