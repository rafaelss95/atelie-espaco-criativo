import type { Node } from "typescript";
import { parse } from "@astrojs/compiler-rs";
import { readFileSync } from "node:fs";
import {
  createSourceFile,
  isBinaryExpression,
  isPropertyAccessExpression,
  isParenthesizedExpression,
  isTemplateExpression,
  ScriptKind,
  ScriptTarget,
  SyntaxKind,
} from "typescript";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const copyTextReferencePattern = /^copy\.text\./u;
type AstroNode = Record<string, unknown>;

export function copyCompositionProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (filePath.endsWith("source/copy.ts")) {
      continue;
    }
    const source = readFileSync(filePath, "utf8");
    if (isAstroFile(filePath)) {
      const { ast } = parse(source);
      const frontmatter = nodeProperty(ast.frontmatter, "program");
      inspectAstroNodes(nodeProperty(frontmatter, "body"), source, filePath, root, problems);
      inspectAstroNodes(ast.body, source, filePath, root, problems);
      continue;
    }
    if (!/\.[cm]?tsx?$/u.test(filePath)) {
      continue;
    }
    const syntaxTree = createSourceFile(filePath, source, ScriptTarget.Latest, true, ScriptKind.TS);
    function inspect(node: Node): void {
      if (
        isBinaryExpression(node) &&
        node.operatorToken.kind === SyntaxKind.PlusToken &&
        containsCopyTextReference(node)
      ) {
        const parentIsConcatenation = hasConcatenationParent(node);
        if (!parentIsConcatenation) {
          const { line } = syntaxTree.getLineAndCharacterOfPosition(node.getStart(syntaxTree));
          problems.push(
            `${filePath.replace(`${root}/`, "")}:${line + 1} concatenates copy text; use a parameterized source/copy.ts key`,
          );
        }
      }
      if (isTemplateExpression(node) && containsCopyTextReference(node)) {
        const { line } = syntaxTree.getLineAndCharacterOfPosition(node.getStart(syntaxTree));
        problems.push(
          `${filePath.replace(`${root}/`, "")}:${line + 1} interpolates copy text; use a parameterized source/copy.ts key`,
        );
      }
      node.forEachChild(inspect);
    }
    inspect(syntaxTree);
  }
  return problems.sort((left, right) => (left < right ? -1 : 1));
}

function hasConcatenationParent(node: Node): boolean {
  let parent = node.parent;
  while (isParenthesizedExpression(parent)) {
    parent = parent.parent;
  }
  return isBinaryExpression(parent) && parent.operatorToken.kind === SyntaxKind.PlusToken;
}

function inspectAstroNodes(
  value: unknown,
  source: string,
  filePath: string,
  root: string,
  problems: string[],
  isParentPlus = false,
): void {
  if (Array.isArray(value)) {
    for (const child of value) {
      inspectAstroNodes(child, source, filePath, root, problems, isParentPlus);
    }
    return;
  }
  if (!isAstroNode(value)) {
    return;
  }
  const type = stringProperty(value, "type");
  if (type === "JSXElement") {
    const openingElement = value.openingElement;
    if (isAstroNode(openingElement) && isAstroNode(openingElement.name)) {
      const elementName = stringProperty(openingElement.name, "name").toLowerCase();
      if (elementName === "script" || elementName === "style") {
        return;
      }
    }
  }
  const isPlus = type === "BinaryExpression" && stringProperty(value, "operator") === "+";
  const isTemplate = type === "TemplateLiteral";
  if ((isPlus || isTemplate) && containsAstroCopyText(value) && (!isParentPlus || isTemplate)) {
    const offset = typeof value.start === "number" ? value.start : 0;
    const line = source.slice(0, offset).split("\n").length;
    problems.push(
      `${filePath.replace(`${root}/`, "")}:${line} composes copy text; use a parameterized source/copy.ts key`,
    );
  }
  for (const [key, child] of Object.entries(value)) {
    if (key !== "parent") {
      inspectAstroNodes(child, source, filePath, root, problems, isPlus);
    }
  }
}

function containsAstroCopyText(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(containsAstroCopyText);
  }
  if (!isAstroNode(value)) {
    return false;
  }
  if (stringProperty(value, "type") === "MemberExpression") {
    const property = nodeProperty(value, "property");
    const name = stringProperty(property, "name");
    if (
      name &&
      `${astroMemberPath(nodeProperty(value, "object"))}.${name}`.startsWith("copy.text.")
    ) {
      return true;
    }
  }
  return Object.values(value).some(containsAstroCopyText);
}

function astroMemberPath(value: AstroNode | null): string {
  if (value === null) {
    return "";
  }
  const type = stringProperty(value, "type");
  if (type === "Identifier") {
    return stringProperty(value, "name");
  }
  if (type === "MemberExpression") {
    const property = nodeProperty(value, "property");
    return `${astroMemberPath(nodeProperty(value, "object"))}.${stringProperty(property, "name")}`;
  }
  return "";
}

function isAstroNode(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function nodeProperty(value: AstroNode | null, property: string): AstroNode | null {
  if (value === null) {
    return null;
  }
  const child = value[property];
  return isAstroNode(child) ? child : null;
}

function stringProperty(value: AstroNode | null, property: string): string {
  if (value === null) {
    return "";
  }
  const result = value[property];
  return typeof result === "string" ? result : "";
}

function containsCopyTextReference(node: Node): boolean {
  if (isPropertyAccessExpression(node) && copyTextReferencePattern.test(node.getText())) {
    return true;
  }
  let isFound = false;
  node.forEachChild((child) => {
    if (containsCopyTextReference(child)) {
      isFound = true;
    }
  });
  return isFound;
}
