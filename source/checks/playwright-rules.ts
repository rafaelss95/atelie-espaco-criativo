import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isPlaywrightTestFile } from "#source/checks/file-kinds.ts";

const EVALUATE_SOURCE_WINDOW = 4000;
export function playwrightProblems(filePath: string, text: string): readonly string[] {
  if (!isPlaywrightTestFile(filePath)) {
    return [];
  }
  const problems: string[] = [];
  if (/force\s*:\s*true/u.test(text)) {
    problems.push(`${filePath} forces a pointer action`);
  }
  if (/\bdispatchEvent\s*\(/u.test(text)) {
    problems.push(`${filePath} dispatches a synthetic event`);
  }
  if (/locator\(\s*['"`]\./u.test(text) || /locator\(\s*['"`]#/u.test(text)) {
    problems.push(`${filePath} uses a class or id locator`);
  }
  if (actionEvaluate(text, filePath)) {
    problems.push(`${filePath} uses evaluate for an action`);
  }
  return problems;
}

const layoutReads = [
  "clientWidth",
  "complete",
  "getAnimations",
  "getBBox",
  "getBoundingClientRect",
  "getComputedStyle",
  "naturalWidth",
  "querySelector",
  "querySelectorAll",
  "scrollWidth",
];

const layoutActions = ["classList", "click(", "dispatchEvent", "setAttribute", "setProperty"];

type BraceStep = {
  depth: number;
  index: number;
};

function actionEvaluate(text: string, filePath: string): boolean {
  for (const match of text.matchAll(/\.evaluate(?:All)?\s*\(/gu)) {
    const slice = evaluateSlice(text, match.index ?? 0);
    const named = namedEvaluateBody(text, slice, filePath);
    const body = named.length > 0 ? named : slice;
    if (!isLayoutRead(body)) {
      return true;
    }
  }
  return false;
}

function namedEvaluateBody(text: string, slice: string, filePath: string): string {
  const match =
    /\.evaluate(?:All)?\s*\(\s*(?:[A-Za-z_][A-Za-z0-9_]*\.)?([A-Za-z_][A-Za-z0-9_]*)\s*[,)]/u.exec(
      slice,
    );
  const name = match?.[1];
  if (name == null) {
    return "";
  }
  const local = functionBody(text, name);
  if (local.length > 0) {
    return local;
  }
  const helperPath = importedHelperPath(text, name, filePath);
  if (helperPath == null) {
    return "";
  }
  const helperText = readFileSync(helperPath, "utf8");
  return functionBody(helperText, name);
}

function functionBody(text: string, name: string): string {
  const marker = `function ${name}`;
  const start = text.indexOf(marker);
  if (start < 0) {
    return "";
  }
  const open = text.indexOf("{", start);
  if (open < 0) {
    return "";
  }
  return braceSlice(text, open);
}

function importedHelperPath(text: string, name: string, filePath: string): string | null {
  const importedPaths = [...text.matchAll(/require\(["']#site\/([^"']+)["']\)/gu)];
  for (const importedPath of importedPaths) {
    const specifier = importedPath[1];
    if (specifier == null) {
      continue;
    }
    const helperDirectory = dirname(filePath);
    const resolvedPaths = [
      join(helperDirectory, specifier),
      join(helperDirectory, "..", specifier),
      join(process.cwd(), specifier),
      join(process.cwd(), "site", specifier),
    ];
    for (const resolvedPath of resolvedPaths) {
      if (existsSync(resolvedPath) && functionBody(readFileSync(resolvedPath, "utf8"), name)) {
        return resolvedPath;
      }
    }
  }
  return null;
}

function braceSlice(text: string, open: number): string {
  let depth = 0;
  let index = open;
  while (index < text.length) {
    const step = nextBrace(text, index, depth);
    depth = step.depth;
    index = step.index;
    if (depth === 0) {
      return text.slice(open, index);
    }
  }
  return text.slice(open);
}

function nextBrace(text: string, index: number, depth: number): BraceStep {
  const character = text.charAt(index);
  if (character === '"' || character === "'" || character === "`") {
    return { depth, index: skipQuoted(text, index) };
  }
  if (character === "{") {
    return { depth: depth + 1, index: index + 1 };
  }
  if (character === "}") {
    return { depth: depth - 1, index: index + 1 };
  }
  return { depth, index: index + 1 };
}

const ESCAPED_PAIR_LENGTH = 2;

function skipQuoted(text: string, start: number): number {
  const quote = text.charAt(start);
  let index = start + 1;
  while (index < text.length) {
    if (text.charAt(index) === "\\") {
      index += ESCAPED_PAIR_LENGTH;
      continue;
    }
    if (text.charAt(index) === quote) {
      return index + 1;
    }
    index += 1;
  }
  return text.length;
}

function evaluateSlice(text: string, start: number): string {
  let depth = 0;
  let hasOpened = false;
  const end = Math.min(text.length, start + EVALUATE_SOURCE_WINDOW);
  for (let index = start; index < end; index += 1) {
    const character = text.charAt(index);
    switch (character) {
      case "(": {
        depth += 1;
        hasOpened = true;
        break;
      }
      case ")": {
        depth -= 1;
        if (hasOpened && depth === 0) {
          return text.slice(start, index + 1);
        }
        break;
      }
    }
  }
  return text.slice(start, end);
}

function isLayoutRead(slice: string): boolean {
  if (!layoutReads.some((name) => slice.includes(name))) {
    return false;
  }
  return !layoutActions.some((name) => slice.includes(name));
}
