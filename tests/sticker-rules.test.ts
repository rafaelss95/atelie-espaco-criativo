import { expect, test } from "vitest";
import { stickerProblems } from "#source/checks/sticker-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("rejects color-suffixed sticker assets", () => {
  const root = writeTree({
    "public/assets/stickers/star-gold.svg": "<svg></svg>",
  });
  const problems = stickerProblems(root);
  expect(problems.some((problem) => problem.includes("color-suffixed"))).toBe(true);
});
