import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isSvgFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const publicAssetsDirectory = join("public");

export function svgMarkupProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const assetsRoot = join(root, publicAssetsDirectory);
  for (const filePath of listFiles(root)) {
    if (!filePath.startsWith(assetsRoot) || !isSvgFile(filePath)) {
      continue;
    }
    const text = readFileSync(filePath, "utf8").trim();
    const relativePath = filePath.slice(root.length + 1).replaceAll("\\", "/");
    if (!text.includes("<svg")) {
      problems.push(`${relativePath} must contain an <svg> root element`);
      continue;
    }
    if (!text.endsWith("</svg>")) {
      problems.push(`${relativePath} must end with a closing </svg> tag`);
    }
  }
  return problems;
}
