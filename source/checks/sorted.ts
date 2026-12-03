import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { listFiles } from "#source/checks/files.ts";
import { stripJsonComments } from "#source/checks/oxlint-rules.ts";
import { numberTwo } from "#source/numbers.ts";

export function checkSorted(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (filePath.endsWith(".json") && !filePath.endsWith("package-lock.json")) {
      problems.push(...jsonFileProblems(filePath));
    }
    if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
      problems.push(...structureProblems(filePath, readFileSync(filePath, "utf8")));
    }
  }
  problems.push(...pathTextProblems(join(root, ".gitignore"), gitignoreProblems));
  problems.push(...pathTextProblems(join(root, "README.md"), readmeListProblems));
  return problems;
}

function pathTextProblems(
  filePath: string,
  inspect: (text: string) => readonly string[],
): readonly string[] {
  if (!existsSync(filePath)) {
    return [`${filePath} is missing`];
  }
  return inspect(readFileSync(filePath, "utf8"));
}

function jsonFileProblems(filePath: string): readonly string[] {
  const text = readFileSync(filePath, "utf8");
  const source = filePath.endsWith(".oxlintrc.json") ? stripJsonComments(text) : text;
  try {
    const value: unknown = JSON.parse(source);
    return jsonKeyProblems(filePath, value, "$");
  } catch {
    return [`${filePath} is not valid JSON`];
  }
}

function jsonKeyProblems(filePath: string, value: unknown, pointer: string): string[] {
  if (Array.isArray(value)) {
    const problems: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
      problems.push(...jsonKeyProblems(filePath, value[index], `${pointer}[${String(index)}]`));
    }
    return problems;
  }
  if (typeof value !== "object" || value === null) {
    return [];
  }
  const entries = Object.entries(value);
  const keys = entries.map(([key]) => key);
  if (!isSorted(keys)) {
    return [`${filePath} ${pointer} keys are not sorted`];
  }
  const problems: string[] = [];
  for (const [key, child] of entries) {
    problems.push(...jsonKeyProblems(filePath, child, `${pointer}.${key}`));
  }
  return problems;
}

function structureProblems(filePath: string, text: string): string[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind(filePath),
  );
  const problems: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isEnumDeclaration(node) && ts.isIdentifier(node.name)) {
      problems.push(...enumMemberProblems(filePath, node.name.text, node.members));
    }
    if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type)) {
      problems.push(...typeFieldProblems(filePath, node.name.text, node.type));
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return problems;
}

function enumMemberProblems(
  filePath: string,
  enumName: string,
  members: readonly ts.EnumMember[],
): string[] {
  const names = members.map((member) => staticPropertyName(member.name));
  if (!isSorted(names)) {
    return [`${filePath} ${enumName} members are not sorted: ${names.join(", ")}`];
  }
  return [];
}

function typeFieldProblems(filePath: string, typeName: string, node: ts.TypeLiteralNode): string[] {
  const names: string[] = [];
  for (const member of node.members) {
    if (!ts.isPropertySignature(member) || member.name === undefined) {
      return [];
    }
    names.push(staticPropertyName(member.name));
  }
  if (!isSorted(names)) {
    return [`${filePath} ${typeName} fields are not sorted: ${names.join(", ")}`];
  }
  return [];
}

function staticPropertyName(name: ts.PropertyName): string {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }
  return name.getText();
}

function scriptKind(filePath: string): ts.ScriptKind {
  if (filePath.endsWith(".tsx")) {
    return ts.ScriptKind.TSX;
  }
  return ts.ScriptKind.TS;
}

function gitignoreProblems(text: string): readonly string[] {
  const entries = text.split("\n").filter((line) => {
    const trimmed = line.trim();
    return trimmed.length > 0 && !trimmed.startsWith("#");
  });
  if (!isSorted(entries)) {
    return [".gitignore entries are not sorted"];
  }
  return [];
}

function readmeListProblems(text: string): readonly string[] {
  const problems: string[] = [];
  const pattern = /<!-- sort:([a-z0-9-]+) -->/gu;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const name = match[0].slice("<!-- sort:".length, -" -->".length);
    const bodyStart = text.indexOf(match[0], cursor) + match[0].length;
    cursor = bodyStart;
    const endMarker = `<!-- /sort:${name} -->`;
    const endIndex = text.indexOf(endMarker, bodyStart);
    if (endIndex === -1) {
      problems.push(`README is missing the ${name} sort end marker`);
      continue;
    }
    const items = readmeItems(text.slice(bodyStart, endIndex));
    if (!isSorted(items)) {
      problems.push(`README ${name} is not sorted: ${items.join(", ")}`);
    }
  }
  return problems;
}

function readmeItems(body: string): string[] {
  const items: string[] = [];
  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ")) {
      items.push(trimmed.slice(numberTwo).trim());
      continue;
    }
    if (!trimmed.startsWith("|") || trimmed.startsWith("| ---") || trimmed.startsWith("| Source")) {
      continue;
    }
    let cell = "";
    for (const piece of trimmed.replace(/^\|/u, "").split("|")) {
      cell = piece.trim();
      break;
    }
    if (cell.length > 0 && cell !== "Source") {
      items.push(cell);
    }
  }
  return items;
}

function isSorted(values: readonly string[]): boolean {
  let previous: string | undefined;
  for (const current of values) {
    if (previous !== undefined && previous > current) {
      return false;
    }
    previous = current;
  }
  return true;
}
