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

test("rejects hardcoded fills in sticker svg markup", () => {
  const root = writeTree({
    "public/assets/stickers/star.svg": '<svg fill="#fff"></svg>',
  });
  expect(stickerProblems(root).some((problem) => problem.includes("hex fills"))).toBe(true);
});
test("requires base sticker assets when the shop manifest is present", () => {
  const root = writeTree({
    "package.json": JSON.stringify({ name: "sample", type: "module" }),
    "public/assets/stickers/.gitkeep": "",
  });
  const problems = stickerProblems(root);
  expect(problems.some((problem) => problem.includes("missing base sticker asset"))).toBe(true);
});
