import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const javascriptExtension = String.fromCodePoint(106, 115);
const markdownExtension = String.fromCodePoint(109, 100);
const textFileExtensions = [
  "astro",
  "css",
  "html",
  "json",
  "mjs",
  "ts",
  "tsx",
  "yml",
  "svg",
  "py",
  javascriptExtension,
  markdownExtension,
] as const;
const textExtensions = new RegExp(`\\.(${textFileExtensions.join("|")})$`, "u");
const files = execSync("git ls-files -z", { encoding: "buffer" })
  .toString("utf8")
  .split("\0")
  .filter((file) => file.length > 0 && textExtensions.test(file));

const problems: string[] = [];
for (const file of files) {
  const buffer = readFileSync(file);
  if (buffer.length === 0) {
    continue;
  }
  const text = buffer.toString("utf8");
  if (text.includes("\r\n")) {
    problems.push(`${file} must use lf line endings`);
  }
  if (!text.endsWith("\n")) {
    problems.push(`${file} must end with a newline`);
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(problem);
  }
  process.exitCode = 1;
}