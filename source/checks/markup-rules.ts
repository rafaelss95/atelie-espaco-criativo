import { isAstroFile, isMarkupFile } from "#source/checks/file-kinds.ts";
import { isCopyFile } from "#source/checks/typescript-rules.ts";

const FRONTMATTER_CLOSING_LENGTH = 4;
const FRONTMATTER_FENCE_LENGTH = 3;

export function markupProblems(filePath: string, text: string): readonly string[] {
  if (isCopyFile(filePath) || filePath.endsWith("public/produtos/kit-colorir.html")) {
    return [];
  }
  const template = astroTemplate(text);
  const withoutEmbedded = template
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, "");
  const problems: string[] = [];
  if (/<!--/u.test(withoutEmbedded)) {
    problems.push(`${filePath} has a comment`);
  }
  if (/\bstyle\s*=/iu.test(withoutEmbedded)) {
    problems.push(`${filePath} uses an inline style`);
  }
  if (hasVisibleMarkupText(withoutEmbedded)) {
    problems.push(`${filePath} has visible text outside source/copy.ts`);
  }
  return problems;
}

export function astroFrontmatter(text: string): string {
  if (!text.startsWith("---")) {
    return "";
  }
  const end = text.indexOf("\n---", FRONTMATTER_FENCE_LENGTH);
  if (end === -1) {
    return "";
  }
  return text.slice(FRONTMATTER_FENCE_LENGTH, end);
}

export function blankMarkupLineProblems(filePath: string, text: string): readonly string[] {
  if (!isMarkupFile(filePath)) {
    return [];
  }
  const lines = markupBody(filePath, text).split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  for (const line of lines) {
    if (line.trim().length === 0) {
      return [`${filePath} has a blank line inside html`];
    }
  }
  return [];
}

export function styleContents(text: string): readonly string[] {
  const contents: string[] = [];
  const pattern = /<style\b[^>]*>([\s\S]*?)<\/style>/giu;
  for (const match of text.matchAll(pattern)) {
    const body = match[1];
    if (body != null) {
      contents.push(body);
    }
  }
  return contents;
}

function astroTemplate(text: string): string {
  if (!text.startsWith("---")) {
    return text;
  }
  const end = text.indexOf("\n---", FRONTMATTER_FENCE_LENGTH);
  if (end === -1) {
    return text;
  }
  return text.slice(end + FRONTMATTER_CLOSING_LENGTH);
}

function markupBody(filePath: string, text: string): string {
  if (!isAstroFile(filePath)) {
    return text;
  }
  if (!text.startsWith("---")) {
    return text;
  }
  const end = text.indexOf("\n---", FRONTMATTER_FENCE_LENGTH);
  if (end === -1) {
    return "";
  }
  let body = text.slice(end + FRONTMATTER_CLOSING_LENGTH);
  if (body.startsWith("\n")) {
    body = body.slice(1);
  }
  return body;
}

function hasVisibleMarkupText(text: string): boolean {
  const pattern = />([^<]+)</gu;
  for (const match of text.matchAll(pattern)) {
    const content = match[1];
    if (content == null) {
      continue;
    }
    const withoutExpressions = stripExpressions(content);
    if (/[\p{L}]/u.test(withoutExpressions)) {
      return true;
    }
  }
  return /\b(?:alt|aria-label|placeholder|title)\s*=\s*["'][^"']*[\p{L}][^"']*["']/iu.test(text);
}

function stripExpressions(content: string): string {
  let result = "";
  let index = 0;
  while (index < content.length) {
    if (content.charAt(index) === "{") {
      index = matchingExpressionEnd(content, index);
      continue;
    }
    result += content.charAt(index);
    index += 1;
  }
  return result;
}

function matchingExpressionEnd(text: string, start: number): number {
  let depth = 0;
  let index = start;
  while (index < text.length) {
    const character = text.charAt(index);
    switch (character) {
      case "{": {
        depth += 1;
        break;
      }
      case "}": {
        depth -= 1;
        if (depth === 0) {
          return index + 1;
        }
        break;
      }
    }
    index += 1;
  }
  return text.length;
}
