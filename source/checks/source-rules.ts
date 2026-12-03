import { readFileSync } from "node:fs";
import { abbreviationProblems } from "#source/checks/abbreviation-rules.ts";
import { cssProblems, keyframeCount } from "#source/checks/css-rules.ts";
import { listFiles } from "#source/checks/files.ts";
import { relativeImportProblems } from "#source/checks/import-rules.ts";
import {
  astroFrontmatter,
  blankMarkupLineProblems,
  markupProblems,
  styleContents,
} from "#source/checks/markup-rules.ts";
import { typescriptProblems } from "#source/checks/typescript-rules.ts";

export function checkSourceRules(root: string): readonly string[] {
  const problems: string[] = [];
  let keyframes = 0;
  for (const filePath of listFiles(root)) {
    const text = readFileSync(filePath, "utf8");
    if (usesModuleImports(filePath)) {
      problems.push(...relativeImportProblems(filePath, text));
    }
    problems.push(...abbreviationProblems(filePath, text));
    if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
      problems.push(...typescriptProblems(filePath, text));
      continue;
    }
    if (filePath.endsWith(".css")) {
      problems.push(...cssProblems(filePath, text));
      keyframes += keyframeCount(text);
      continue;
    }
    if (filePath.endsWith(".html")) {
      problems.push(...markupProblems(filePath, text));
      problems.push(...blankMarkupLineProblems(filePath, text));
      continue;
    }
    if (filePath.endsWith(".astro")) {
      problems.push(...markupProblems(filePath, text));
      problems.push(...blankMarkupLineProblems(filePath, text));
      problems.push(...typescriptProblems(filePath, astroFrontmatter(text)));
      for (const style of styleContents(text)) {
        problems.push(...cssProblems(filePath, style));
        keyframes += keyframeCount(style);
      }
    }
  }
  if (keyframes > 1) {
    problems.push("CSS uses more than one keyframes animation");
  }
  return problems;
}

function usesModuleImports(filePath: string): boolean {
  return (
    filePath.endsWith(".astro") ||
    filePath.endsWith(".cjs") ||
    filePath.endsWith(".css") ||
    filePath.endsWith(".js") ||
    filePath.endsWith(".mjs") ||
    filePath.endsWith(".ts") ||
    filePath.endsWith(".tsx")
  );
}
