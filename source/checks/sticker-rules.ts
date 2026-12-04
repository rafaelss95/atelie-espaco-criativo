import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isSvgFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";
import { STICKER_NAMES } from "#source/stickers.ts";

const stickerDirectorySuffix = join("public", "assets", "stickers");
const colorSuffixPattern = /-(blue|gold|green|lilac)\.svg$/i;
const hexInSvgPattern = /#([0-9a-fA-F]{3,8})\b|stop-color\s*=\s*["']#[^"']+["']/;

export function stickerProblems(root: string): readonly string[] {
  const problems: string[] = [];
  const stickerRoot = join(root, stickerDirectorySuffix);
  for (const filePath of listFiles(root)) {
    if (!filePath.includes(stickerDirectorySuffix)) {
      continue;
    }
    if (!isSvgFile(filePath)) {
      continue;
    }
    const fileName = filePath.slice(filePath.lastIndexOf("/") + 1);
    if (colorSuffixPattern.test(fileName)) {
      problems.push(
        `${filePath}: remove color-suffixed sticker files; paint tones with CSS on sticker-graphic`,
      );
    }
    const text = readFileSync(filePath, "utf8");
    if (hexInSvgPattern.test(text)) {
      problems.push(
        `${filePath}: sticker SVG must not contain hardcoded hex fills or stop-color values`,
      );
    }
  }
  if (existsSync(join(root, "package.json")) && existsSync(stickerRoot)) {
    const listed = new Set(
      listFiles(root)
        .filter((filePath) => filePath.startsWith(stickerRoot) && isSvgFile(filePath))
        .map((filePath) => filePath.slice(filePath.lastIndexOf("/") + 1).replace(/\.svg$/, "")),
    );
    for (const name of STICKER_NAMES) {
      if (!listed.has(name)) {
        problems.push(`${stickerRoot}/${name}.svg: missing base sticker asset`);
      }
    }
  }
  return problems;
}
