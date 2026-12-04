import { execSync } from "node:child_process";

function run(command: string): number {
  const start = performance.now();
  try {
    execSync(command, { stdio: "ignore" });
  } catch {
    return performance.now() - start;
  }
  return performance.now() - start;
}

const checkSourceInMilliseconds = run("npm run check:source");
const lintInMilliseconds = run("npm run lint");
console.log(`check:source ${(checkSourceInMilliseconds / 1000).toFixed(3)}s`);
console.log(`lint ${(lintInMilliseconds / 1000).toFixed(3)}s`);