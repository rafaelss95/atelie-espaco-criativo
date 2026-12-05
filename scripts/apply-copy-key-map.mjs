import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const map = JSON.parse(readFileSync(join(root, "scripts/copy-key-map.json"), "utf8"));
const copyPath = join(root, "source/copy.ts");
let copy = readFileSync(copyPath, "utf8");
for (const [legacy, next] of Object.entries(map)) {
  copy = copy.replace(new RegExp(`^(\\s+)${legacy}:`, "gmu"), `$1${next}:`);
}
writeFileSync(copyPath, copy);

const files = execSync("git ls-files", { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((file) => file.length > 0);
for (const file of files) {
  if (file === "source/copy.ts" || !/\.(astro|ts|tsx|js|mjs)$/.test(file)) {
    continue;
  }
  let text = readFileSync(join(root, file), "utf8");
  let hasChanged = false;
  for (const [legacy, next] of Object.entries(map)) {
    const pattern = new RegExp(`copy\\.text\\.${legacy}\\b`, "gu");
    if (pattern.test(text)) {
      text = text.replace(pattern, `copy.text.${next}`);
      hasChanged = true;
    }
  }
  if (hasChanged) {
    writeFileSync(join(root, file), text);
  }
}
