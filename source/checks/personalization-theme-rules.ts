import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PREVIEW_PATH = join("source", "personalization-preview.ts");
const THEME_KIND_PATH = join("source", "personalization-theme-kind.ts");
const THEME_RESOLVER_PATH = join("source", "personalization-themes.ts");

export function personalizationThemeProblems(root: string): readonly string[] {
  const filePath = join(root, THEME_RESOLVER_PATH);
  if (!existsSync(filePath)) {
    return [`${THEME_RESOLVER_PATH} is missing`];
  }
  const text = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  const previewPath = join(root, PREVIEW_PATH);
  if (existsSync(previewPath)) {
    const previewText = readFileSync(previewPath, "utf8");
    if (previewText.includes('from "#source/personalization-themes.ts"')) {
      problems.push(`${PREVIEW_PATH} must not import or re-export theme resolution helpers`);
    }
  }
  if (!existsSync(join(root, THEME_KIND_PATH))) {
    problems.push(`${THEME_KIND_PATH} must hold PersonalizationThemeKind`);
  }
  if (text.includes(".includes(")) {
    problems.push(`${THEME_RESOLVER_PATH} must map themes by label or id, not substring matching`);
  }
  if (!text.includes("personalizationThemeKindByLabel")) {
    problems.push(`${THEME_RESOLVER_PATH} must build theme lookups from copy labels`);
  }
  if (text.includes("personalization-preview.ts")) {
    problems.push(
      `${THEME_RESOLVER_PATH} must import PersonalizationThemeKind from the leaf module`,
    );
  }
  return problems;
}
