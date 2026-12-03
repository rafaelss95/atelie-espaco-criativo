import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import { listFiles } from "#source/checks/files.ts";
import { numberFour, numberThree } from "#source/numbers.ts";

const root = process.cwd();
const check = process.argv.includes("--check");
const problems: string[] = [];

for (const filePath of listFiles(root)) {
  if (!filePath.endsWith(".astro")) {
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
    return text
      .split("\n")
      .filter((line, index, lines) => line.trim().length > 0 || index === lines.length - 1)
      .join("\n");
  }
  const end = text.indexOf("\n---", numberThree);
  if (end === -1) {
    return text;
  }
  const frontmatter = text.slice(0, end + numberFour);
  const markup = text
    .slice(end + numberFour)
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .join("\n");
  const body = markup.length > 0 ? `\n${markup}` : "";
  return `${frontmatter}${body}\n`;
}
