import ts from "typescript";

const negativeWords = ["cannot", "hasno", "isnot", "isun", "no", "non", "nor", "not"];
const negativePrefixes = [
  [
    "dis",
    ["allow", "allowed", "appear", "appeared", "connect", "connected", "like", "miss", "missed"],
  ],
  [
    "un",
    [
      "able",
      "available",
      "checked",
      "expected",
      "finished",
      "seen",
      "selected",
      "set",
      "supported",
      "used",
    ],
  ],
] as const;

const allowedNames = [
  "disabled",
  "none",
  "normal",
  "note",
  "notes",
  "notification",
  "notifications",
  "node",
  "nodes",
  "undefined",
  "unknown",
];

export function polarityProblems(filePath: string, text: string): readonly string[] {
  if (isScript(filePath)) {
    return scriptProblems(filePath, text);
  }
  if (filePath.endsWith(".css") || filePath.endsWith(".astro") || filePath.endsWith(".html")) {
    return classProblems(filePath, text);
  }
  return [];
}

function isCopyTextKey(node: ts.Identifier): boolean {
  const parent = node.parent;
  if (!ts.isPropertyAccessExpression(parent) || parent.name !== node) {
    return false;
  }
  const receiver = parent.expression;
  if (
    !ts.isPropertyAccessExpression(receiver) ||
    !ts.isIdentifier(receiver.name) ||
    receiver.name.text !== "text" ||
    !ts.isIdentifier(receiver.expression) ||
    receiver.expression.text !== "copy"
  ) {
    return false;
  }
  return true;
}

function isMatcher(node: ts.Identifier): boolean {
  return (
    node.text === "not" && ts.isPropertyAccessExpression(node.parent) && node.parent.name === node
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

export function polarityScriptProblemsFromSource(
  source: ts.SourceFile,
  filePath: string,
): readonly string[] {
  if (filePath.endsWith("copy.ts")) {
    return [];
  }
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && !isMatcher(node) && !isCopyTextKey(node)) {
      problems.push(...nameProblem(filePath, node.text));
    }
    if (
      ts.isStringLiteral(node) &&
      ts.isPropertyAssignment(node.parent) &&
      node.parent.name === node
    ) {
      problems.push(...nameProblem(filePath, node.text));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return unique(problems);
}

function scriptProblems(filePath: string, text: string): readonly string[] {
  if (filePath.endsWith("copy.ts")) {
    return [];
  }
  const source = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind(filePath),
  );
  return polarityScriptProblemsFromSource(source, filePath);
}

function classProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  for (const match of text.matchAll(/(?:^|[^-\w])\.(-?[_a-z][\w-]*)/giu)) {
    const name = match[1];
    if (name !== undefined) {
      problems.push(...nameProblem(filePath, name));
    }
  }
  for (const match of text.matchAll(/\bclass="([^"]*)"/gu)) {
    const value = match[1] ?? "";
    for (const name of value.split(/\s+/u)) {
      if (name.length > 0) {
        problems.push(...nameProblem(filePath, name));
      }
    }
  }
  return unique(problems);
}

function nameProblem(filePath: string, name: string): readonly string[] {
  const plain = name.replaceAll("aria-", "");
  if (allowedNames.includes(plain.toLowerCase()) || allowedNames.includes(name.toLowerCase())) {
    return [];
  }
  for (const segment of segments(name)) {
    if (allowedNames.includes(segment)) {
      continue;
    }
    if (negativeWords.includes(segment) || negativePrefix(segment)) {
      return [`${filePath} uses the negative name ${name}`];
    }
  }
  return [];
}

function segments(name: string): readonly string[] {
  return name
    .replaceAll(/([a-z])([A-Z])/gu, "$1 $2")
    .toLowerCase()
    .split(/[^a-z]+/u)
    .filter((segment) => segment.length > 0);
}

function negativePrefix(segment: string): boolean {
  for (const [prefix, stems] of negativePrefixes) {
    if (!segment.startsWith(prefix) || segment.length === prefix.length) {
      continue;
    }
    const rest = segment.slice(prefix.length);
    if ((stems as readonly string[]).includes(rest)) {
      return true;
    }
  }
  return false;
}

function unique(problems: readonly string[]): readonly string[] {
  return [...new Set(problems)];
}

function scriptKind(filePath: string): ts.ScriptKind {
  if (filePath.endsWith(".tsx")) {
    return ts.ScriptKind.TSX;
  }
  return ts.ScriptKind.TS;
}
