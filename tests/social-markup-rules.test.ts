import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { socialMarkupProblems } from "#source/checks/social-markup-rules.ts";

test("social markup guardrails pass for this repository", () => {
  expect(socialMarkupProblems(process.cwd())).toEqual([]);
});

test("flags inline social icons in a scratch tree", () => {
  const root = mkdtempSync(join(tmpdir(), "social-markup-"));
  const pageFolder = join(root, "src", "pages");
  mkdirSync(pageFolder, { recursive: true });
  writeFileSync(
    join(pageFolder, "index.astro"),
    '<a href={store.instagram.url}><circle cx="17.2" cy="6.8"></circle></a><path d="M12.04 2C6.58"></path>\n',
  );
  const problems = socialMarkupProblems(root);
  expect(problems).toEqual(
    expect.arrayContaining([
      "src/pages/index.astro must route Instagram profile links through InstagramProfileLink or InstagramSocialLink",
      "src/pages/index.astro must render InstagramGlyph instead of an inline Instagram SVG",
      "src/pages/index.astro must render WhatsAppGlyphCompact instead of an inline compact WhatsApp SVG",
    ]),
  );
});
