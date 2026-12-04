import ts from "typescript";
import { blankLineBetweenMemberProblemsFromSource } from "#source/checks/blank-line-rules.ts";
import { booleanPrefixProblemsFromSource } from "#source/checks/boolean-prefix-rules.ts";
import { polarityScriptProblemsFromSource } from "#source/checks/polarity-rules.ts";
import { timingNamingProblemsFromSource } from "#source/checks/timing-naming-rules.ts";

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
