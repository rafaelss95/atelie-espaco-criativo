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
]);
const allowedWhatsAppGlyphFiles = new Set([
  "src/components/WhatsAppGlyph.astro",
  "src/components/WhatsAppGlyphCompact.astro",
]);

const allowedShopeeGlyphFiles = new Set(["src/components/ShopeeGlyph.astro"]);
const allowedWhatsAppOutlineGlyphFiles = new Set(["src/components/WhatsAppOutlineGlyph.astro"]);
const shopeeGlyphPattern = /M4\.6 7\.3h14\.8l\.7 12\.1/u;
const whatsAppOutlineGlyphPattern = /M3\.6 20\.4l1\.2-3\.6A8\.6/u;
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
        `${normalized} must route Instagram profile links through InstagramProfileLink`,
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

export function shopeeGlyphProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    const normalized = relative(root, filePath).split("\\").join("/");
    if (
      shopeeGlyphPattern.test(readFileSync(filePath, "utf8")) &&
      !allowedShopeeGlyphFiles.has(normalized)
    ) {
      problems.push(`${normalized} must render ShopeeGlyph instead of an inline Shopee SVG`);
    }
  }
  return problems;
}

export function whatsAppOutlineGlyphProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    const normalized = relative(root, filePath).split("\\").join("/");
    if (
      whatsAppOutlineGlyphPattern.test(readFileSync(filePath, "utf8")) &&
      !allowedWhatsAppOutlineGlyphFiles.has(normalized)
    ) {
      problems.push(
        `${normalized} must render WhatsAppOutlineGlyph instead of an inline outline WhatsApp SVG`,
      );
    }
  }
  return problems;
}
