import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import { normalizeCssSpacing } from "#source/checks/css-spacing-rules.ts";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const FRONTMATTER_CLOSING_LENGTH = 4;
const FRONTMATTER_FENCE_LENGTH = 3;
const root = process.cwd();
const check = process.argv.includes("--check");
const problems: string[] = [];

for (const filePath of listFiles(root)) {
  if (!isAstroFile(filePath)) {
    continue;
  }
  const source = readFileSync(filePath, "utf8");
  const formatted = await formatAstro(source);
  if (formatted === source) {
    continue;
  }
  if (check) {
    problems.push(filePath.slice(root.length + 1));
    continue;
  }
  writeFileSync(filePath, formatted);
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(problem);
  }
  process.exitCode = 1;
}

async function formatAstro(source: string): Promise<string> {
  const formatted = await format(source, {
    filepath: join(root, "page.astro"),
    parser: "astro",
    plugins: ["prettier-plugin-astro"],
  });
  return stripMarkupBlankLines(formatted);
}

function stripMarkupBlankLines(text: string): string {
  if (!text.startsWith("---")) {
    return `${stripMarkupSegments(text).replace(/\n+$/u, "")}\n`;
  }
  const end = text.indexOf("\n---", FRONTMATTER_FENCE_LENGTH);
  if (end === -1) {
    return text;
  }
  const frontmatter = text.slice(0, end + FRONTMATTER_CLOSING_LENGTH);
  const markup = stripMarkupSegments(text.slice(end + FRONTMATTER_CLOSING_LENGTH)).replace(
    /\n+$/u,
    "",
  );
  const body = markup.length > 0 ? `\n${markup}` : "";
  return `${frontmatter}${body}\n`;
}

function stripMarkupSegments(text: string): string {
  const segments = text.split(/(<style\b[^>]*>[\s\S]*?<\/style>)/giu);
  return segments
    .map((segment) => {
      if (/^<style\b/iu.test(segment)) {
        return normalizeStyleSegment(segment);
      }
      return segment
        .split("\n")
        .filter((line, index, lines) => line.trim().length > 0 || index === lines.length - 1)
        .join("\n");
    })
    .join("");
}

function normalizeStyleSegment(segment: string): string {
  const openingEnd = segment.indexOf(">");
  const closingStart = segment.toLowerCase().lastIndexOf("</style>");
  if (openingEnd < 0 || closingStart < 0) {
    return segment;
  }
  const opening = segment.slice(0, openingEnd + 1);
  const css = segment.slice(openingEnd + 1, closingStart);
  const closing = segment.slice(closingStart);
  return `${opening}${normalizeCssSpacing(css)}${closing}`;
}
