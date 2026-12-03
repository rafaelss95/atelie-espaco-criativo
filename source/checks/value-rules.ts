import ts from "typescript";

const valueExtensions = [".js", ".mjs", ".ts", ".tsx"];

export function valueProblems(filePath: string, text: string): readonly string[] {
  if (!valueExtensions.some((extension) => filePath.endsWith(extension))) {
    return [];
  }
  const problems: string[] = [];
  problems.push(...undefinedValueProblems(filePath, text));
  problems.push(...constGapProblems(filePath, text));
  if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
    problems.push(...inlineTypeProblems(filePath, text));
  }
  return problems;
}

function undefinedValueProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  const source = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node): void => {
    if (
      ts.isReturnStatement(node) &&
      node.expression !== undefined &&
      isUndefined(node.expression)
    ) {
      problems.push(`${filePath} returns undefined where null is required`);
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      isUndefined(node.right)
    ) {
      problems.push(`${filePath} assigns undefined where null is required`);
    }
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer !== undefined &&
      isUndefined(node.initializer)
    ) {
      problems.push(`${filePath} assigns undefined where null is required`);
    }
    if (ts.isPropertyAssignment(node) && isUndefined(node.initializer)) {
      problems.push(`${filePath} assigns undefined where null is required`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function inlineTypeProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  const source = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node): void => {
    if (ts.isTypeLiteralNode(node) && !ts.isTypeAliasDeclaration(node.parent)) {
      problems.push(`${filePath} uses an inline object type where a named type is required`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function constGapProblems(filePath: string, text: string): readonly string[] {
  const lines = text.split("\n");
  let previousConst = false;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (line.trim().length === 0) {
      const next = lines[index + 1] ?? "";
      if (previousConst && /^\s*(?:export\s+)?const\s/u.test(next)) {
        return [`${filePath} has a blank line between const declarations`];
      }
      continue;
    }
    previousConst = /^\s*(?:export\s+)?const\s/u.test(line);
  }
  return [];
}

function isUndefined(node: ts.Expression): boolean {
  return ts.isIdentifier(node) && node.text === "undefined";
}
