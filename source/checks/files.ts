import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const skippedDirectoryNames = new Set([
  ".astro",
  ".git",
  "artifacts",
  "coverage",
  "dist",
  "node_modules",
]);

export function listFiles(root: string): readonly string[] {
  const found: string[] = [];
  const entries = readdirSync(root, { encoding: "utf8", recursive: true });
  for (const relativePath of entries) {
    const parts = relativePath.split(/[/\\]/u);
    if (parts.some((part) => skippedDirectoryNames.has(part))) {
      continue;
    }
    const fullPath = join(root, relativePath);
    if (!statSync(fullPath).isFile()) {
      continue;
    }
    found.push(fullPath);
  }
  found.sort((left, right) => (left < right ? -1 : 1));
  return found;
}
