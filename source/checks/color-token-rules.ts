import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const stylePath = join("src", "styles", "main.css");

export function colorTokenProblems(root: string): readonly string[] {
  const filePath = join(root, stylePath);
  if (!existsSync(filePath)) {
    return [];
  }
  const style = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  if (/--color-token-\d+/u.test(style)) {
    problems.push("main.css must not keep legacy --color-token-* names after the palette rename");
  }
  if (!style.includes("--color-neutral-100:") || !style.includes("--color-text:")) {
    problems.push("main.css must expose the semantic --color-* palette and role tokens");
  }
  if (!/--color-control-border:\s*var\(--color-/u.test(style)) {
    problems.push("main.css must define --color-control-border with a semantic --color-* token");
  }
  if (!style.includes("var(--color-control-border)")) {
    problems.push("main.css must style controls with var(--color-control-border)");
  }
  return problems;
}
