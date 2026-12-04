import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const allowedInstagramGlyphFiles = new Set(["src/components/InstagramGlyph.astro"]);
const allowedInstagramHrefFiles = new Set([
  "src/components/InstagramBrandHandleLink.astro",
  "src/components/InstagramFooterHandleLink.astro",
  "src/components/InstagramInlineProfileLink.astro",
  "src/components/InstagramProfileLink.astro",
  "src/components/InstagramSocialLink.astro",
]);
const allowedWhatsAppGlyphFiles = new Set([
  "src/components/WhatsAppGlyph.astro",
  "src/components/WhatsAppGlyphCompact.astro",
]);

const instagramGlyphPattern = /cx="17\.2"\s+cy="6\.8"/u;
const instagramHrefPattern = /store\.instagram\.url/u;
const whatsAppBrandPattern = /M17\.472 14\.382/u;
const whatsAppCompactPattern = /M12\.04 2C6\.58/u;

export function socialMarkupProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    if (!isAstroFile(filePath)) {
      continue;
    }
    const normalized = relative(root, filePath).split("\\").join("/");
    const text = readFileSync(filePath, "utf8");
    if (instagramHrefPattern.test(text) && !allowedInstagramHrefFiles.has(normalized)) {
      problems.push(
        `${normalized} must route Instagram profile links through InstagramProfileLink or InstagramSocialLink`,
      );
    }
    if (instagramGlyphPattern.test(text) && !allowedInstagramGlyphFiles.has(normalized)) {
      problems.push(`${normalized} must render InstagramGlyph instead of an inline Instagram SVG`);
    }
    if (whatsAppCompactPattern.test(text) && !allowedWhatsAppGlyphFiles.has(normalized)) {
      problems.push(
        `${normalized} must render WhatsAppGlyphCompact instead of an inline compact WhatsApp SVG`,
      );
    }
    if (whatsAppBrandPattern.test(text) && !allowedWhatsAppGlyphFiles.has(normalized)) {
      problems.push(
        `${normalized} must render WhatsAppGlyph instead of an inline brand WhatsApp SVG`,
      );
    }
  }
  return problems;
}
