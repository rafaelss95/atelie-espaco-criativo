import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isAbbreviationCheckedFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const copyReferencePattern = /\bcopy\.text\.([a-zA-Z][a-zA-Z0-9]*)/gu;
const copyTextKeyPattern = /^\s+([a-zA-Z][a-zA-Z0-9]*):/gmu;
const copySourceMarker = "const copySource = {";

export function copyTextKeysFromSource(copyText: string): ReadonlySet<string> {
  const sourceStart = copyText.indexOf(copySourceMarker);
  if (sourceStart < 0) {
    return new Set();
  }
  const textStart = copyText.indexOf("  text: {", sourceStart);
  if (textStart < 0) {
    return new Set();
  }
  let textEnd = copyText.indexOf("\n  },\n} satisfies CopySource;", textStart);
  if (textEnd < 0) {
    textEnd = copyText.indexOf("\n  },\n} satisfies {", textStart);
  }
  if (textEnd < 0) {
    return new Set();
  }
  const block = copyText.slice(textStart, textEnd);
  const keys = new Set<string>();
  for (const match of block.matchAll(copyTextKeyPattern)) {
    const key = match[1];
    if (key != null) {
      keys.add(key);
    }
  }
  return keys;
}

export function copyReferenceProblems(root: string): readonly string[] {
  const copyPath = join(root, "source", "copy.ts");
  if (!existsSync(copyPath)) {
    return [];
  }
  const defined = copyTextKeysFromSource(readFileSync(copyPath, "utf8"));
  const referenced = new Map<string, Set<string>>();
  for (const filePath of listFiles(root)) {
    if (!isAbbreviationCheckedFile(filePath)) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    for (const match of text.matchAll(copyReferencePattern)) {
      const key = match[1];
      if (key == null) {
        continue;
      }
      const files = referenced.get(key) ?? new Set<string>();
      files.add(filePath.replace(`${root}/`, ""));
      referenced.set(key, files);
    }
  }
  const problems: string[] = [];
  for (const [key, files] of referenced) {
    if (!defined.has(key)) {
      problems.push(
        `source/copy.ts is missing text key ${key} referenced in ${[...files].sort().join(", ")}`,
      );
    }
  }
  return problems.sort((left, right) => (left < right ? -1 : 1));
}
