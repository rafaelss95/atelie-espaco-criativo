import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  isAstroFile,
  isAbbreviationCheckedFile,
  isJavaScriptFile,
  isTypeScriptSourceFile,
} from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const copyReferencePattern = /\bcopy\.text\.([a-zA-Z][a-zA-Z0-9]*)/gu;
const copyTextKeyPattern = /^\s+([a-zA-Z][a-zA-Z0-9]*):/gmu;
const copyIconCharacterPattern = /[\p{Extended_Pictographic}★☆]/u;
const copySourceMarker = "const copySource = {";

function isCopyConsumerFile(filePath: string, copyPath: string): boolean {
  const normalizedPath = filePath.replaceAll("\\", "/");
  return (
    filePath !== copyPath &&
    !normalizedPath.includes("/source/checks/") &&
    !normalizedPath.includes("/test/") &&
    !normalizedPath.includes("/tests/")
  );
}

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
    if (!isAbbreviationCheckedFile(filePath) || !isCopyConsumerFile(filePath, copyPath)) {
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

export function copyIconProblems(root: string): readonly string[] {
  const copyPath = join(root, "source", "copy.ts");
  if (!existsSync(copyPath)) {
    return [];
  }
  return readFileSync(copyPath, "utf8")
    .split("\n")
    .flatMap((line, index) =>
      copyIconCharacterPattern.test(line)
        ? [`source/copy.ts contains an icon character on line ${index + 1}`]
        : [],
    );
}

export function unreferencedCopyTextKeyProblems(root: string): readonly string[] {
  const copyPath = join(root, "source", "copy.ts");
  if (!existsSync(copyPath)) {
    return [];
  }
  const defined = copyTextKeysFromSource(readFileSync(copyPath, "utf8"));
  const sourceFiles = listFiles(root).filter((filePath) => {
    if (!isCopyConsumerFile(filePath, copyPath)) {
      return false;
    }
    return isAstroFile(filePath) || isJavaScriptFile(filePath) || isTypeScriptSourceFile(filePath);
  });
  const source = sourceFiles.map((filePath) => readFileSync(filePath, "utf8")).join("\n");
  const unreferenced = [...defined].filter((key) => {
    const quotedKey = new RegExp(`(["'])${key}\\1`, "u");
    return !source.includes(`copy.text.${key}`) && !quotedKey.test(source);
  });
  return unreferenced.sort().map((key) => `source/copy.ts has unreferenced text key ${key}`);
}
