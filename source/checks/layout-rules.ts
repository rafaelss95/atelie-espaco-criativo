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
  const stylePath = join(root, "src/styles/main.css");
  const style = existsSync(stylePath) ? readFileSync(stylePath, "utf8") : "";
  const suite = readFileSync(suitePath, "utf8");
  const problems: string[] = [];
  if (!style.includes("--float-band")) {
    problems.push("src/styles/main.css lacks a float band");
  }
  if (!style.includes("@media (hover: hover) and (pointer: fine)")) {
    problems.push("src/styles/main.css opens a floating label for every pointer");
  }
  if (!style.includes("max-height: 5rem")) {
    problems.push("src/styles/main.css lets the phone header grow past 5rem");
  }
  if (!suite.includes("hasTouch")) {
    problems.push("site/tests/responsive.spec.js lacks a touch pointer");
  }
  if (!suite.includes("SCROLL_SAMPLE_DISTANCE_IN_PIXELS")) {
    problems.push("site/tests/responsive.spec.js does not scroll the whole page");
  }
  if (!suite.includes("frequent questions are narrower")) {
    problems.push("site/tests/responsive.spec.js ignores a narrow question list");
  }
  if (!suite.includes("logo bow is clipped") || !style.includes("padding-block: 0.75rem")) {
    problems.push("the logo bow can leave the header");
  }
  if (!suite.includes("handle meets the header edge")) {
    problems.push("site/tests/responsive.spec.js lets the handle meet the header edge");
  }
  if (/faq-list\s*\{[^}]*padding-right/u.test(style)) {
    problems.push("src/styles/main.css narrows the frequent questions");
  }
  for (const viewport of viewportNames) {
    if (!suite.includes(viewport)) {
      problems.push(`site/tests/responsive.spec.js misses ${viewport}`);
    }
  }
  return problems;
}
