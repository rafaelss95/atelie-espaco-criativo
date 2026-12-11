import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { bindingProblems } from "#source/checks/binding-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

const SHOP_BINDING_CHECK_TIMEOUT_IN_MILLISECONDS = 60_000;

test(
  "rejects a reveal direction read before it exists",
  () => {
    const broken = [
      "const element = document.body;",
      "element.dataset[data - animate] = direction;",
      "",
    ].join("\n");
    const sound = [
      'const direction = "left";',
      "const element = document.body;",
      "element.dataset.animate = direction;",
      "",
    ].join("\n");
    const problems = bindingProblems("sample.ts", broken);
    expect(problems.some((problem) => problem.includes("Cannot find name"))).toBe(true);
    expect(bindingProblems("sample.ts", sound)).toEqual([]);
  },
  SHOP_BINDING_CHECK_TIMEOUT_IN_MILLISECONDS,
);

test(
  "accepts the shop script bindings",
  () => {
    const filePath = join(repositoryRoot(), "src", "scripts", "shop.ts");
    expect(bindingProblems(filePath, readFileSync(filePath, "utf8"))).toEqual([]);
  },
  SHOP_BINDING_CHECK_TIMEOUT_IN_MILLISECONDS,
);
