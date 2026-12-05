import { expect, test } from "vitest";
import { svgMarkupProblems } from "#source/checks/svg-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("requires public svg assets to close with </svg>", () => {
  const root = writeTree({
    "public/assets/products/sample.svg": "<svg><rect /></svg>",
  });
  expect(svgMarkupProblems(root)).toEqual([]);
});

test("flags an svg missing its closing tag", () => {
  const root = writeTree({
    "public/icons/sample.svg": "<svg><circle /></svg",
  });
  expect(svgMarkupProblems(root).some((problem) => problem.includes("closing </svg>"))).toBe(true);
});

test("accepts this repository", () => {
  expect(svgMarkupProblems(process.cwd())).toEqual([]);
});
