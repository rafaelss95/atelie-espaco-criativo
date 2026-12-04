import { readFileSync } from "node:fs";
import { listFiles } from "#source/checks/files.ts";
import { store } from "#source/store.ts";

const canonicalStorePath = "source/store.ts";
const textExtensions = [".astro", ".css", ".js", ".json", ".md", ".ts", ".yml"];

export function storeProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    const relativePath = filePath.slice(root.length + 1).replaceAll("\\", "/");
    if (relativePath === canonicalStorePath || relativePath === "source/checks/store-rules.ts") {
      continue;
    }
    if (relativePath === "tests/store-rules.test.ts") {
      continue;
    }
    if (!textExtensions.some((extension) => relativePath.endsWith(extension))) {
      continue;
    }
    const text = readFileSync(filePath, "utf8");
    if (text.includes(store.whatsapp.number) || text.includes(store.whatsapp.display)) {
      problems.push(`${relativePath} stores the WhatsApp number outside ${canonicalStorePath}`);
    }
    if (text.includes(store.instagram.handle) || text.includes(store.instagram.url)) {
      problems.push(`${relativePath} stores the Instagram contact outside ${canonicalStorePath}`);
    }
    if (text.includes(store.shopee.url)) {
      problems.push(`${relativePath} stores the Shopee URL outside ${canonicalStorePath}`);
    }
  }
  return problems;
}
