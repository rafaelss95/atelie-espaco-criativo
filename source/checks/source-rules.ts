import { readFileSync } from "node:fs";
import { cssProblems, keyframeCount } from "./css-rules.ts";
import { listFiles } from "./files.ts";
import { astroFrontmatter, markupProblems, styleContents } from "./markup-rules.ts";
import { typescriptProblems } from "./typescript-rules.ts";

export function checkSourceRules(root: string): readonly string[] {
  const problems: string[] = [];
  let keyframes = 0;
  for (const filePath of listFiles(root)) {
    const text = readFileSync(filePath, "utf8");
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
      continue;
    }
    if (filePath.endsWith(".astro")) {
      problems.push(...markupProblems(filePath, text));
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
