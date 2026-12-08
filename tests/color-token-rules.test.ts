import { expect, test } from "vitest";
import { colorTokenProblems } from "#source/checks/color-token-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("requires semantic palette tokens and rejects literal white backgrounds", () => {
  const root = writeTree({
    "src/styles/main.css": [
      ":root {",
      "  --color-neutral-100: #fff;",
      "  --color-text: #333;",
      "  --color-control-border: var(--color-neutral-100);",
      "}",
      ".control { border-color: var(--color-control-border); }",
      ".surface { background: white; }",
      "",
    ].join("\n"),
  });
  expect(colorTokenProblems(root)).toContain(
    "src/styles/main.css:7 must not use a literal white background; use a var(--color-*) token",
  );
});

test("checks source hex colors and honors explicit input and token exceptions", () => {
  const root = writeTree({
    "source/copy.ts": [
      'const token = { accentHex: "#123456" };',
      'const input = \'<input type="color" value="#123456">\';',
      "",
    ].join("\n"),
    "source/sample.ts": 'const accent = "#123456";\n',
    "src/sample.astro": [
      '<input type="color" value="#123456" data-color="#123456" data-tint="#123456" name="theme-color">',
      '<div style="color: #123456"></div>',
      "",
    ].join("\n"),
    "src/styles/ignored.css": ".sample { color: #123456; }\n",
  });
  expect(colorTokenProblems(root)).toContain(
    "source/sample.ts:1 must not use a hex color literal; define a CSS token and reference it with var()",
  );
  expect(colorTokenProblems(root)).toContain(
    "src/sample.astro:2 must not use a hex color literal; define a CSS token and reference it with var()",
  );
  expect(colorTokenProblems(root)).not.toContain(
    "source/copy.ts:1 must not use a hex color literal; define a CSS token and reference it with var()",
  );
});

test("reports missing palette contract and missing main stylesheet", () => {
  const root = writeTree({ "src/styles/main.css": ".sample { color: red; }\n" });
  expect(colorTokenProblems(root)).toEqual([
    "main.css must expose the semantic --color-* palette and role tokens",
    "main.css must define --color-control-border with a semantic --color-* token",
    "main.css must style controls with var(--color-control-border)",
  ]);
  expect(colorTokenProblems(writeTree({}))).toEqual([]);
});
