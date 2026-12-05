import { expect, test } from "vitest";
import { storeProblems } from "#source/checks/store-rules.ts";
import { store } from "#source/store.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("rejects contact numbers outside source/store.ts", () => {
  const root = writeTree({
    "source/store.ts": `export const store = ${JSON.stringify(store)};\n`,
    "src/pages/home.astro": `${store.whatsapp.display}\n${store.instagram.url}\n${store.shopee.url}\n`,
  });
  const problems = storeProblems(root);
  expect(problems).toContain(
    "src/pages/home.astro stores the WhatsApp number outside source/store.ts",
  );
  expect(problems).toContain(
    "src/pages/home.astro stores the Instagram contact outside source/store.ts",
  );
  expect(problems).toContain("src/pages/home.astro stores the Shopee URL outside source/store.ts");
});

test("accepts this repository", () => {
  expect(storeProblems(process.cwd())).toEqual([]);
});
