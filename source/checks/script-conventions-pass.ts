import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { blankLineBetweenMemberProblemsFromSource } from "#source/checks/blank-line-rules.ts";
import { booleanPrefixProblemsFromSource } from "#source/checks/boolean-prefix-rules.ts";
import { polarityScriptProblemsFromSource } from "#source/checks/polarity-rules.ts";
import { timingNamingProblemsFromSource } from "#source/checks/timing-naming-rules.ts";

const siteStylePath = join("src", "styles", "main.css");
const customPropertyNameWithTokenPattern = /--[a-z0-9-]*token[a-z0-9-]*\s*:/giu;
const customPropertyRadiusNamePattern = /--(?!radius-)[a-z0-9-]*radius[a-z0-9-]*\s*:/giu;

export function siteStylesheetConventionProblems(root: string): readonly string[] {
  const filePath = join(root, siteStylePath);
  if (!existsSync(filePath)) {
    return [];
  }
  const style = readFileSync(filePath, "utf8");
  if (customPropertyNameWithTokenPattern.test(style)) {
    return ["main.css must not declare custom properties whose names contain 'token'"];
  }
  if (customPropertyRadiusNamePattern.test(style)) {
    return ["main.css must prefix border-radius custom properties with --radius-"];
  }
  return [];
}

export function scriptConventionProblems(filePath: string, text: string): readonly string[] {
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
  return [
    ...booleanPrefixProblemsFromSource(source, filePath),
    ...timingNamingProblemsFromSource(source, filePath),
    ...blankLineBetweenMemberProblemsFromSource(filePath, source),
    ...polarityScriptProblemsFromSource(source, filePath),
  ];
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
