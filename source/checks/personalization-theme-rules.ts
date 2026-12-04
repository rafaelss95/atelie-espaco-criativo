import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const THEME_RESOLVER_PATH = join("source", "personalization-themes.ts");

export function personalizationThemeProblems(root: string): readonly string[] {
  const filePath = join(root, THEME_RESOLVER_PATH);
  if (!existsSync(filePath)) {
    return [`${THEME_RESOLVER_PATH} is missing`];
  }
  const text = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  if (text.includes(".includes(")) {
    problems.push(`${THEME_RESOLVER_PATH} must map themes by label or id, not substring matching`);
  }
  if (!text.includes("personalizationThemeKindByLabel")) {
    problems.push(`${THEME_RESOLVER_PATH} must build theme lookups from copy labels`);
  }
  return problems;
}
