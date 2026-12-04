import { execSync } from "node:child_process";

const MILLISECONDS_PER_SECOND = 1000;
const BENCHMARK_SECONDS_PRECISION = 3;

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
console.log(
  `check:source ${(checkSourceInMilliseconds / MILLISECONDS_PER_SECOND).toFixed(BENCHMARK_SECONDS_PRECISION)}s`,
);
console.log(
  `lint ${(lintInMilliseconds / MILLISECONDS_PER_SECOND).toFixed(BENCHMARK_SECONDS_PRECISION)}s`,
);
