import { readFileSync } from "node:fs";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const literalDisabledPattern = /\sdisabled(?:\s*=\s*(?:""|''|\{true\}|\{false\})|\s|\/?>)/u;
const literalAriaDisabledPattern = /\saria-disabled\s*=\s*(?:"true"|'true'|\{true\}|\{"true"\})/u;

export function disabledMarkupProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (!isAstroFile(filePath)) {
      continue;
    }
    const relativePath = filePath.slice(root.length + 1);
    if (!relativePath.startsWith("src/")) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    for (const [index, line] of text.split("\n").entries()) {
      if (literalDisabledPattern.test(line) || literalAriaDisabledPattern.test(line)) {
        problems.push(
          `${relativePath}:${String(index + 1)} must not hardcode disabled state; use setControlDisabled in shop.ts`,
        );
      }
    }
  }
  return problems;
}
