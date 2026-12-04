import { readFileSync } from "node:fs";
import { join } from "node:path";

const stylePath = join("src", "styles", "site.css");

export function boardColorProblems(root: string): readonly string[] {
  const filePath = join(root, stylePath);
  const style = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  if (!style.includes("--color-token-55: #1c6691")) {
    problems.push("board azul text must use --color-token-55 #1c6691 in light theme");
  }
  if (
    !style.includes(".composer-item[data-color=azul] .item-text") ||
    !style.includes("-webkit-text-fill-color: var(--color-token-55)")
  ) {
    problems.push("colored board text must set -webkit-text-fill-color on .item-text");
  }
  if (!style.includes(":root[data-theme=dark] .filter-chip:hover")) {
    problems.push("dark theme must restore .filter-chip:hover colors");
  }
  if (!style.includes(":root[data-theme=dark] .composer-item[data-color=azul] [data-item-text] .item-text")) {
    problems.push("dark theme must restore colored board text above the generic [data-item-text] rule");
  }
  if (!style.includes("var(--color-token-135)") || !style.includes("--color-token-135: #4fa87a")) {
    problems.push("dark board verde text must use --color-token-135");
  }
  if (!style.includes("var(--color-token-136)") || !style.includes("--color-token-136: #d8c2f2")) {
    problems.push("dark board lilas text must use --color-token-136");
  }
  return problems;
}