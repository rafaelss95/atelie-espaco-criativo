import { expect, test } from "vitest";
import { copyCompositionProblems } from "#source/checks/copy-composition-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("rejects TypeScript copy concatenation and template interpolation", () => {
  const root = writeTree({
    "source/copy.ts": "export const copy = {};\n",
    "src/sample.ts": [
      'const joined = copy.text.prefix + " suffix";',
      ["const interpolated = `", "$", "{copy.text.prefix} suffix`;"].join(""),
      'const grouped = "prefix" + copy.text.value + "suffix";',
      "",
    ].join("\n"),
  });
  expect(copyCompositionProblems(root)).toEqual([
    "src/sample.ts:1 concatenates copy text; use a parameterized source/copy.ts key",
    "src/sample.ts:2 interpolates copy text; use a parameterized source/copy.ts key",
    "src/sample.ts:3 concatenates copy text; use a parameterized source/copy.ts key",
  ]);
});

test("rejects Astro copy composition and skips script and style content", () => {
  const root = writeTree({
    "source/copy.ts": "export const copy = {};\n",
    "src/sample.astro": [
      "---",
      'const title = copy.text.title + " suffix";',
      "---",
      "<p>{copy.text.title + copy.text.suffix}</p>",
      ["<p>{`", "$", "{copy.text.title} suffix`}</p>"].join(""),
      "<script>const label = copy.text.label + ' suffix';</script>",
      "<style>.label::after { content: copy.text.label + ' suffix'; }</style>",
      "",
    ].join("\n"),
  });
  expect(copyCompositionProblems(root)).toEqual([
    "src/sample.astro:2 composes copy text; use a parameterized source/copy.ts key",
    "src/sample.astro:4 composes copy text; use a parameterized source/copy.ts key",
    "src/sample.astro:5 composes copy text; use a parameterized source/copy.ts key",
  ]);
});

test("allows ordinary string composition and ignores non-code files", () => {
  const root = writeTree({
    "notes.txt": "copy.text.value + 'suffix'",
    "src/sample.ts": [
      'const label = "prefix" + "suffix";',
      "const template = `plain text`;",
      "",
    ].join("\n"),
  });
  expect(copyCompositionProblems(root)).toEqual([]);
});

test("handles Astro fragments and computed copy members", () => {
  const root = writeTree({
    "src/fragment.astro": [
      "<>",
      '<p>{copy.text["title"] + " suffix"}</p>',
      '<p>{copy["text"].title + " suffix"}</p>',
      "</>",
      "",
    ].join("\n"),
  });
  expect(copyCompositionProblems(root)).toEqual([]);
});

test("handles TypeScript concatenation nesting and files outside TS or Astro", () => {
  const root = writeTree({
    "source/copy.ts": "export const copy = {};\n",
    "src/readme.md": "copy.text.heading + ' suffix'",
    "src/sample.tsx": [
      'const nested = (copy.text.heading + "!") + "?";',
      'const computed = copy["text"].heading + " suffix";',
      "",
    ].join("\n"),
  });
  expect(copyCompositionProblems(root)).toEqual([
    "src/sample.tsx:1 concatenates copy text; use a parameterized source/copy.ts key",
  ]);
});
