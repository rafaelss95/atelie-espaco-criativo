import { readFileSync } from "node:fs";
import { listFiles } from "#source/checks/files.ts";

const skipLinkTarget = "content";
const sectionLinkTargets = ["about", "feedback", "theme-board"] as const;
const referenceAttributes = [
  "aria-controls",
  "aria-describedby",
  "aria-errormessage",
  "aria-labelledby",
  "for",
] as const;

type SourceText = {
  filePath: string;
  text: string;
};

export function identifierProblems(root: string): readonly string[] {
  const texts = listFiles(root)
    .filter((filePath) => isChecked(filePath))
    .map((filePath) => ({ filePath, text: readFileSync(filePath, "utf8") }));
  const allowed = referencedIdentifiers(texts);
  allowed.add(skipLinkTarget);
  sectionLinkTargets.forEach((name) => {
    allowed.add(name);
  });
  const problems: string[] = [];
  texts.forEach((file) => {
    problems.push(...fileIdentifierProblems(file, allowed));
  });
  return problems;
}

function referencedIdentifiers(texts: readonly SourceText[]): Set<string> {
  const allowed = new Set<string>();
  const pattern = new RegExp(String.raw`\b(?:${referenceAttributes.join("|")})="([^"]*)"`, "gu");
  texts.forEach((file) => {
    addReferences(file.text, pattern, allowed);
  });
  return allowed;
}

function addReferences(text: string, pattern: RegExp, allowed: Set<string>): void {
  for (const match of text.matchAll(pattern)) {
    addNames(match[1] ?? "", allowed);
  }
}

function addNames(value: string, allowed: Set<string>): void {
  value.split(/\s+/u).forEach((name) => {
    if (name.length > 0) {
      allowed.add(name);
    }
  });
}

function fileIdentifierProblems(file: SourceText, allowed: ReadonlySet<string>): readonly string[] {
  const problems: string[] = [];
  if (isMarkup(file.filePath)) {
    for (const match of file.text.matchAll(/(?<![\w-])id="([^"]+)"/gu)) {
      const name = match[1] ?? "";
      if (!allowed.has(name)) {
        problems.push(`${file.filePath} gives ${name} an id`);
      }
    }
  }
  const lookup = ["getElementBy", "Id("].join("");
  if (file.text.includes(lookup)) {
    problems.push(`${file.filePath} uses getElementById`);
  }
  for (const match of file.text.matchAll(/querySelector(?:All)?\(\s*[`'"]#([A-Za-z_][\w-]*)/gu)) {
    const name = match[1] ?? "";
    if (!allowed.has(name)) {
      problems.push(`${file.filePath} selects #${name}`);
    }
  }
  if (file.filePath.endsWith(".css")) {
    problems.push(...styleIdentifierProblems(file, allowed));
  }
  return problems;
}

function styleIdentifierProblems(
  file: SourceText,
  allowed: ReadonlySet<string>,
): readonly string[] {
  const problems: string[] = [];
  for (const match of file.text.matchAll(/(^|[^-\w#])#([A-Za-z_][\w-]*)/gu)) {
    const name = match[2] ?? "";
    if (allowed.has(name) || isHexColor(name)) {
      continue;
    }
    problems.push(`${file.filePath} selects #${name}`);
  }
  return problems;
}

function isHexColor(name: string): boolean {
  return (
    /^[0-9a-f]{3}$/iu.test(name) || /^[0-9a-f]{6}$/iu.test(name) || /^[0-9a-f]{8}$/iu.test(name)
  );
}

function isChecked(filePath: string): boolean {
  return isMarkup(filePath) || isScript(filePath) || filePath.endsWith(".css");
}

function isMarkup(filePath: string): boolean {
  return filePath.endsWith(".astro") || filePath.endsWith(".html");
}

function isScript(filePath: string): boolean {
  return (
    filePath.endsWith(".js") ||
    filePath.endsWith(".mjs") ||
    filePath.endsWith(".cjs") ||
    filePath.endsWith(".ts") ||
    filePath.endsWith(".tsx")
  );
}
