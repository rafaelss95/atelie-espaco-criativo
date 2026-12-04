import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const stylePath = join("src", "styles", "site.css");

export function boardColorProblems(root: string): readonly string[] {
  const filePath = join(root, stylePath);
  if (!existsSync(filePath)) {
    return [];
  }
  const style = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  if (!style.includes("--color-sky-265: #1c6691") && !style.includes("var(--color-sky-260)") && !style.includes("var(--color-text-item-azul)")) {
    problems.push("board azul text must use the sky text token in light theme");
  }
  if (
    !style.includes(".composer-item[data-color=azul] .item-text") ||
    !style.includes("-webkit-text-fill-color")
  ) {
    problems.push("colored board text must set -webkit-text-fill-color on .item-text");
  }
  if (!style.includes(":root[data-theme=dark] .filter-chip:hover")) {
    problems.push("dark theme must restore .filter-chip:hover colors");
  }
  if (!style.includes(":root[data-theme=dark] .composer-item[data-color=azul] [data-item-text] .item-text")) {
    problems.push("dark theme must restore colored board text above the generic [data-item-text] rule");
  }
  if (!style.includes("var(--color-mint-150)") || !style.includes(":root[data-theme=dark] .composer-item[data-color=verde]")) {
    problems.push("dark board verde text must use --color-mint-150");
  }
  if (!style.includes("var(--color-lilac-300)") || !style.includes(":root[data-theme=dark] .composer-item[data-color=lilas]")) {
    problems.push("dark board lilas text must use --color-lilac-300");
  }
  return problems;
}
