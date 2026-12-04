import ts from "typescript";

const timeMeasurePattern =
  /(?:Delay|Duration|Timeout|Interval|Hold|Stagger|Pause|Wait|Vibrate|SampleWindow)/u;

export function timingNamingProblems(filePath: string, text: string): readonly string[] {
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
  return timingNamingProblemsFromSource(source, filePath);
}

export function timingNamingProblemsFromSource(
  source: ts.SourceFile,
  filePath: string,
): readonly string[] {
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      problems.push(...timeConstantProblems(filePath, node));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...new Set(problems)];
}

function timeConstantProblems(filePath: string, node: ts.VariableDeclaration): readonly string[] {
  if (
    !ts.isIdentifier(node.name) ||
    node.initializer === undefined ||
    !isNumeric(node.initializer)
  ) {
    return [];
  }
  const name = node.name.text;
  if (name.endsWith("_IN_MILLISECONDS")) {
    return [];
  }
  if (!timeMeasurePattern.test(name)) {
    return [];
  }
  if (
    ts.isVariableStatement(node.parent) &&
    ts
      .getModifiers(node.parent as ts.VariableStatement)
      ?.some((modifier) => modifier.kind === ts.SyntaxKind.ConstKeyword)
  ) {
    return [`${filePath} must name the time constant ${name} with an _IN_MILLISECONDS suffix`];
  }
  return [];
}

function isNumeric(initializer: ts.Expression): boolean {
  if (ts.isNumericLiteral(initializer)) {
    return true;
  }
  return (
    ts.isPrefixUnaryExpression(initializer) &&
    initializer.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(initializer.operand)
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
