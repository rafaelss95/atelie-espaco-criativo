import { readFileSync } from "node:fs";
import { join } from "node:path";
import { copyTextKeysFromSource } from "#source/checks/copy-reference-rules.ts";
import { reportProblems } from "#source/checks/report.ts";

const root = process.cwd();
const defined = copyTextKeysFromSource(readFileSync(join(root, "source", "copy.ts"), "utf8"));
const shopText = readFileSync(join(root, "src", "scripts", "shop.ts"), "utf8");
const pattern = /\bcopy\.text\.([a-zA-Z][a-zA-Z0-9]*)/gu;
const problems: string[] = [];
for (const match of shopText.matchAll(pattern)) {
  const key = match[1];
  if (key != null && !defined.has(key)) {
    problems.push(`src/scripts/shop.ts references missing copy.text.${key}`);
  }
}
process.exitCode = reportProblems(problems);
