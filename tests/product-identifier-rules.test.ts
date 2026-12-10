import { describe, expect, test } from "vitest";
import { productIdentifierProblems } from "#source/checks/product-identifier-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

describe("product identifier rules", () => {
  test("ignores trees without the product modules", () => {
    expect(productIdentifierProblems(writeTree({}))).toEqual([]);
  });
  test("flags bad data-part values and stray product pages", () => {
    const root = writeTree({
      "src/pages/catalogo.astro": [
        '<div data-part="Português"></div>',
        '<div data-part=""></div>',
        '<div data-part=""></div>',
        "",
      ].join("\n"),
      "src/pages/produtos/[slug].astro": "<ProductDetailSection />\n",
      "src/pages/produtos/extra.astro": "<section></section>\n",
    });
    const problems = productIdentifierProblems(root);
    expect(problems.some((problem) => problem.includes("English kebab-case"))).toBe(true);
    expect(problems.some((problem) => problem.includes("extra.astro"))).toBe(true);
    expect(problems.some((problem) => problem.includes("generic product template"))).toBe(true);
  });
  test("accepts this repository", () => {
    expect(productIdentifierProblems(process.cwd())).toEqual([]);
  });
});
