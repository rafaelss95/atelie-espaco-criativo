import { isCopyFile } from "#source/checks/typescript-rules.ts";

const FRONTMATTER_CLOSING_SLICE_LENGTH = 4;
const FRONTMATTER_FENCE_LENGTH = 3;
const MINIMUM_ATTRIBUTE_COUNT = 2;
const attributePattern = /(?:^|\s)([A-Za-z_:][\w:.-]*)(?=\s*(?:=|\/?\s*>))/gu;

export function markupAttributeOrderProblems(filePath: string, text: string): readonly string[] {
  if (!isMarkup(filePath) || isCopyFile(filePath)) {
    return [];
  }
  const body = filePath.endsWith(".astro") ? astroMarkup(text) : text;
  const problems: string[] = [];
  const tagPattern = /<([A-Za-z][\w.-]*)\b([^<>]*?)(\/?)>/gu;
  for (const match of body.matchAll(tagPattern)) {
    const attrs = match[2] ?? "";
    if (attrs.includes("{...") || attrs.trim().length === 0) {
      continue;
    }
    const names = attributeNames(attrs);
    if (names.length < MINIMUM_ATTRIBUTE_COUNT) {
      continue;
    }
    const sorted = [...names].sort((left, right) => left.localeCompare(right, "en"));
    if (!names.every((name, index) => name === sorted[index])) {
      problems.push(`${filePath} must sort html attributes alphabetically on <${match[1]}>`);
      break;
    }
  }
  return problems;
}

function astroMarkup(text: string): string {
  if (!text.startsWith("---")) {
    return text;
  }
  const end = text.indexOf("\n---", FRONTMATTER_FENCE_LENGTH);
  if (end === -1) {
    return text;
  }
  return text.slice(end + FRONTMATTER_CLOSING_SLICE_LENGTH);
}

function attributeNames(attrs: string): readonly string[] {
  const names: string[] = [];
  for (const match of attrs.matchAll(attributePattern)) {
    const name = match[1];
    if (name !== undefined && name !== "/" && !name.startsWith("/")) {
      names.push(name.toLowerCase());
    }
  }
  return names;
}

function isMarkup(filePath: string): boolean {
  return filePath.endsWith(".astro") || filePath.endsWith(".html");
}
