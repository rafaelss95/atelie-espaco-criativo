import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const viewportNames = [
  "1024x768",
  "1280x800",
  "1440x900",
  "320x640",
  "360x800",
  "390x844",
  "430x932",
  "768x1024",
];

export function layoutProblems(root: string): readonly string[] {
  const suitePath = join(root, "site/tests/responsive.spec.js");
  if (!existsSync(suitePath)) {
    return [];
  }
  const stylePath = join(root, "src/styles/site.css");
  const style = existsSync(stylePath) ? readFileSync(stylePath, "utf8") : "";
  const suite = readFileSync(suitePath, "utf8");
  const problems: string[] = [];
  if (!style.includes("--float-band")) {
    problems.push("src/styles/site.css lacks a float band");
  }
  if (!style.includes("@media (hover: hover) and (pointer: fine)")) {
    problems.push("src/styles/site.css opens a floating label for every pointer");
  }
  if (!style.includes("max-height: 5rem")) {
    problems.push("src/styles/site.css lets the phone header grow past 5rem");
  }
  if (!suite.includes("hasTouch")) {
    problems.push("site/tests/responsive.spec.js lacks a touch pointer");
  }
  for (const viewport of viewportNames) {
    if (!suite.includes(viewport)) {
      problems.push(`site/tests/responsive.spec.js misses ${viewport}`);
    }
  }
  return problems;
}
