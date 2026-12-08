import { parse } from "@astrojs/compiler-rs";
import { isAstroFile, isMarkupFile } from "#source/checks/file-kinds.ts";
import { isCopyFile } from "#source/checks/typescript-rules.ts";

const FRONTMATTER_CLOSING_LENGTH = 4;
const FRONTMATTER_FENCE_LENGTH = 3;
const visibleCopyAttributeSuffixPattern =
  /(?:alt|caption|confirmation|description|error|heading|hint|label|message|placeholder|prompt|reason|roledescription|status|summary|text|title|tooltip|valuetext)$/u;

type AstroNode = Record<string, unknown>;

export function markupProblems(filePath: string, text: string): readonly string[] {
  if (isCopyFile(filePath)) {
    return [];
  }
  if (isAstroFile(filePath) && hasUnclosedFrontmatter(text)) {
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
  if (hasVisibleMarkupText(text)) {
    problems.push(`${filePath} has visible text outside source/copy.ts`);
  }
  return problems;
}

function hasUnclosedFrontmatter(text: string): boolean {
  return text.startsWith("---") && !text.includes("\n---", FRONTMATTER_FENCE_LENGTH);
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
  const markup = markupBody(filePath, text)
    .replace(/\n?<script\b[^>]*>[\s\S]*?<\/script>\n?/giu, "")
    .replace(/\n?<style\b[^>]*>[\s\S]*?<\/style>\n?/giu, "");
  const lines = markup.split("\n");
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
  const template = text
    .replace(/^---[\s\S]*?\n---/u, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, "");
  const { ast } = parse(template);
  return hasVisibleCopyNode(ast.body);
}

function hasVisibleCopyNode(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => hasVisibleCopyNode(item));
  }
  if (!isAstroNode(value)) {
    return false;
  }
  switch (stringProperty(value, "type")) {
    case "JSXText": {
      return hasLetters(stringProperty(value, "value"));
    }
    case "JSXElement": {
      return hasVisibleElementCopy(value);
    }
    case "JSXExpressionContainer": {
      return isVisibleStringExpression(value.expression);
    }
    case "JSXFragment": {
      return hasVisibleCopyNode(value.children);
    }
    default: {
      return false;
    }
  }
}

function hasVisibleElementCopy(element: AstroNode): boolean {
  const openingElement = nodeProperty(element, "openingElement");
  const elementName = nodeProperty(openingElement, "name");
  const name = stringProperty(elementName, "name").toLowerCase();
  if (name === "script" || name === "style") {
    return false;
  }
  return (
    hasVisibleCopyAttribute(nodeProperty(openingElement, "attributes")) ||
    hasVisibleCopyNode(element.children)
  );
}

function hasVisibleCopyAttribute(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.some((attribute) => {
    if (!isAstroNode(attribute)) {
      return false;
    }
    const attributeName = nodeProperty(attribute, "name");
    const rawName = stringProperty(attributeName, "name").toLowerCase();
    if (rawName.startsWith("data-")) {
      return false;
    }
    const name = rawName.replaceAll("-", "");
    if (name !== "value" && !visibleCopyAttributeSuffixPattern.test(name)) {
      return false;
    }
    return isVisibleStringExpression(attribute.value);
  });
}

function isVisibleStringExpression(value: unknown): boolean {
  if (!isAstroNode(value)) {
    return false;
  }
  switch (stringProperty(value, "type")) {
    case "Literal": {
      return hasLetters(typeof value.value === "string" ? value.value : "");
    }
    case "JSXExpressionContainer": {
      return isVisibleStringExpression(value.expression);
    }
    case "TemplateLiteral": {
      return (
        Array.isArray(value.quasis) &&
        value.quasis.some((quasi) => {
          const literal = nodeProperty(quasi, "value");
          return hasLetters(stringProperty(literal, "cooked"));
        })
      );
    }
    default: {
      return false;
    }
  }
}

function hasLetters(value: string): boolean {
  return /[\p{L}]/u.test(value);
}

function isAstroNode(value: unknown): value is AstroNode {
  return typeof value === "object" && value !== null;
}

function nodeProperty(value: unknown, property: string): AstroNode | null {
  if (!isAstroNode(value)) {
    return null;
  }
  const result = value[property];
  return isAstroNode(result) ? result : null;
}

function stringProperty(value: unknown, property: string): string {
  if (!isAstroNode(value)) {
    return "";
  }
  const result = value[property];
  return typeof result === "string" ? result : "";
}
