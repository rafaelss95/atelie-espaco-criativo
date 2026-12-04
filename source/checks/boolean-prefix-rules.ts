import ts from "typescript";

const allowedPrefixes = ["can", "has", "is", "should"] as const;

export function booleanPrefixProblems(filePath: string, text: string): readonly string[] {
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
  return booleanPrefixProblemsFromSource(source, filePath);
}

export function booleanPrefixProblemsFromSource(
  source: ts.SourceFile,
  filePath: string,
): readonly string[] {
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    for (const name of booleanNames(node)) {
      if (!hasAllowedPrefix(name)) {
        problems.push(
          `${filePath} names the boolean ${name} without an is, has, can, or should prefix`,
        );
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...new Set(problems)];
}

function booleanNames(node: ts.Node): readonly string[] {
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && isBoolean(node)) {
    return [node.name.text];
  }
  if (ts.isParameter(node) && ts.isIdentifier(node.name) && isBoolean(node)) {
    return [node.name.text];
  }
  return [];
}

function isBoolean(node: ts.VariableDeclaration | ts.ParameterDeclaration): boolean {
  if (node.type !== undefined) {
    return node.type.kind === ts.SyntaxKind.BooleanKeyword;
  }
  const initializer = node.initializer;
  if (initializer === undefined) {
    return false;
  }
  if (
    initializer.kind === ts.SyntaxKind.TrueKeyword ||
    initializer.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return true;
  }
  return false;
}

function hasAllowedPrefix(name: string): boolean {
  const lower = name.replace(/([A-Z])/gu, "_$1").toLowerCase();
  return allowedPrefixes.some((prefix) => lower.startsWith(`${prefix}_`) || lower === prefix);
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
