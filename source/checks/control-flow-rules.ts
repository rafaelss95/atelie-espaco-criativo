import ts from "typescript";

const minimumChainLength = 2;

export function controlFlowProblems(filePath: string, text: string): readonly string[] {
  if (!isScript(filePath)) {
    return [];
  }
  const source = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind(filePath),
  );
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isSwitchStatement(node)) {
      for (const clause of node.caseBlock.clauses) {
        if (ts.isDefaultClause(clause)) {
          problems.push(`${filePath} uses default in a switch`);
        }
      }
    }
    if (ts.isIfStatement(node) && node.elseStatement !== undefined) {
      const compared = equalityChain(node, source);
      if (compared !== null) {
        problems.push(`${filePath} compares ${compared} with if instead of switch`);
      }
    }
    if (
      ts.isBlock(node) ||
      ts.isSourceFile(node) ||
      ts.isModuleBlock(node) ||
      ts.isCaseClause(node)
    ) {
      problems.push(...exclusiveIfProblems(filePath, node.statements, source));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function equalityChain(statement: ts.IfStatement, source: ts.SourceFile): string | null {
  let count = 0;
  let compared = "";
  let current: ts.Statement | undefined = statement;
  while (current !== undefined && ts.isIfStatement(current)) {
    const name = comparedName(current.expression, source);
    if (name === null) {
      return null;
    }
    if (compared === "") {
      compared = name;
    }
    if (name !== compared) {
      return null;
    }
    count += 1;
    const following: ts.Statement | undefined = current.elseStatement;
    if (following !== undefined && ts.isIfStatement(following)) {
      current = following;
      continue;
    }
    break;
  }
  if (count < minimumChainLength) {
    return null;
  }
  return compared;
}

function comparedName(expression: ts.Expression, source: ts.SourceFile): string | null {
  if (
    !ts.isBinaryExpression(expression) ||
    expression.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken
  ) {
    return null;
  }
  if (ts.isStringLiteral(expression.right) || ts.isNumericLiteral(expression.right)) {
    return expression.left.getText(source);
  }
  if (ts.isStringLiteral(expression.left) || ts.isNumericLiteral(expression.left)) {
    return expression.right.getText(source);
  }
  return null;
}

function exclusiveIfProblems(
  filePath: string,
  statements: readonly ts.Statement[],
  source: ts.SourceFile,
): readonly string[] {
  const problems: string[] = [];
  let index = 0;
  while (index < statements.length && isGuard(statements[index])) {
    index += 1;
  }
  let run = 0;
  let compared = "";
  for (let cursor = index; cursor < statements.length; cursor += 1) {
    const statement = statements[cursor];
    if (
      statement !== undefined &&
      ts.isIfStatement(statement) &&
      statement.elseStatement === undefined &&
      !isGuard(statement)
    ) {
      const name = comparedName(statement.expression, source);
      if (name !== null && (compared === "" || compared === name)) {
        compared = name;
        run += 1;
        continue;
      }
    }
    if (run >= minimumChainLength) {
      problems.push(`${filePath} compares ${compared} with separate if statements`);
    }
    run = 0;
    compared = "";
  }
  if (run >= minimumChainLength) {
    problems.push(`${filePath} compares ${compared} with separate if statements`);
  }
  return problems;
}

function isGuard(statement: ts.Statement | undefined): boolean {
  if (
    statement === undefined ||
    !ts.isIfStatement(statement) ||
    statement.elseStatement !== undefined
  ) {
    return false;
  }
  return isExit(statement.thenStatement);
}

function isExit(statement: ts.Statement): boolean {
  if (ts.isBlock(statement)) {
    return statement.statements.every((entry) => isExit(entry));
  }
  return (
    ts.isReturnStatement(statement) ||
    ts.isThrowStatement(statement) ||
    ts.isBreakStatement(statement) ||
    ts.isContinueStatement(statement)
  );
}

function isScript(filePath: string): boolean {
  return (
    filePath.endsWith(".js") ||
    filePath.endsWith(".mjs") ||
    filePath.endsWith(".ts") ||
    filePath.endsWith(".tsx")
  );
}

function scriptKind(filePath: string): ts.ScriptKind {
  if (filePath.endsWith(".tsx")) {
    return ts.ScriptKind.TSX;
  }
  return ts.ScriptKind.TS;
}
