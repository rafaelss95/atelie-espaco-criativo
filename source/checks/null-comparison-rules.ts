import { readFileSync } from "node:fs";
import ts from "typescript";
import { isScriptFile, isTypeScriptSourceFile, scriptKindForPath } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const scopedRoots = ["scripts", "site", "source", "src"];

export function nullComparisonProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (!isScopedComparisonFile(filePath, root)) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    problems.push(...undefinedEqualityProblems(filePath, text));
  }
  return problems;
}

function isScopedComparisonFile(filePath: string, root: string): boolean {
  const relative = filePath.slice(root.length + 1).replaceAll("\\", "/");
  const top = relative.split("/")[0] ?? "";
  if (!scopedRoots.includes(top)) {
    return false;
  }
  return filePath.endsWith(".ts") || filePath.endsWith(".tsx") || filePath.endsWith(".js");
}

function undefinedEqualityProblems(filePath: string, text: string): readonly string[] {
  if (filePath.endsWith("null-comparison-rules.ts")) {
    return [];
  }
  if (!isScriptFile(filePath) && !filePath.endsWith(".js")) {
    return [];
  }
  const kind = isTypeScriptSourceFile(filePath)
    ? scriptKindForPath(filePath)
    : ts.ScriptKind.JS;
  const source = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, kind);
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isBinaryExpression(node) && isStrictUndefinedComparison(node)) {
      problems.push(
        `${filePath} compares to undefined with a strict equality operator, use == null or != null instead`,
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function isStrictUndefinedComparison(node: ts.BinaryExpression): boolean {
  const operator = node.operatorToken.kind;
  const isStrictEquality =
    operator === ts.SyntaxKind.EqualsEqualsEqualsToken ||
    operator === ts.SyntaxKind.ExclamationEqualsEqualsToken;
  if (!isStrictEquality) {
    return false;
  }
  return isUndefinedIdentifier(node.left) || isUndefinedIdentifier(node.right);
}

function isUndefinedIdentifier(node: ts.Node): boolean {
  return ts.isIdentifier(node) && node.text === "undefined";
}