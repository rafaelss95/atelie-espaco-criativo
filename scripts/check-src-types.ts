import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bindingProblems } from "#source/checks/binding-rules.ts";
import { reportProblems } from "#source/checks/report.ts";

const filePath = join(process.cwd(), "src", "scripts", "shop.ts");
const problems = bindingProblems(filePath, readFileSync(filePath, "utf8")).map(
  (problem) => `${filePath} ${problem}`,
);
process.exitCode = reportProblems(problems);
