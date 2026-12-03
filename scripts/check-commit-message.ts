import { readFileSync } from "node:fs";
import { commitMessageProblems } from "#source/checks/commit-message.ts";
import { reportProblems } from "#source/checks/report.ts";
import { numberTwo } from "#source/numbers.ts";

function commitText(commandArguments: readonly string[]): string {
  const filePath = commandArguments[0];
  if (filePath !== undefined && !filePath.startsWith("--")) {
    return readFileSync(filePath, "utf8");
  }
  return process.env["COMMIT_TITLE"] ?? "";
}

process.exitCode = reportProblems(commitMessageProblems(commitText(process.argv.slice(numberTwo))));
