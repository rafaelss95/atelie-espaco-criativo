import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

export enum SocialMarkupRule {
  INSTAGRAM = "instagram",
  SHOPEE = "shopee",
  WHATSAPP = "whatsapp",
}

const allowedInstagramHrefFiles = new Set([
  "src/components/InstagramBrandHandleLink.astro",
  "src/components/InstagramFooterHandleLink.astro",
  "src/components/InstagramInlineProfileLink.astro",
  "src/components/InstagramProfileLink.astro",
]);
const allowedWhatsAppIconFiles = new Set(["src/components/WhatsAppIcon.astro"]);
const allowedShopeeIconFiles = new Set(["src/components/ShopeeIcon.astro"]);
const shopeeIconPattern = /M4\.6 7\.3h14\.8l\.7 12\.1/u;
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
    if (whatsAppCompactPattern.test(text) && !allowedWhatsAppIconFiles.has(normalized)) {
      problems.push(
        `${normalized} must render WhatsAppIcon instead of an inline compact WhatsApp SVG`,
      );
    }
    if (whatsAppBrandPattern.test(text) && !allowedWhatsAppIconFiles.has(normalized)) {
      problems.push(
        `${normalized} must render WhatsAppIcon instead of an inline brand WhatsApp SVG`,
      );
    }
  }
  return problems;
}

export function shopeeIconProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(root)) {
    const normalized = relative(root, filePath).split("\\").join("/");
    if (
      shopeeIconPattern.test(readFileSync(filePath, "utf8")) &&
      !allowedShopeeIconFiles.has(normalized)
    ) {
      problems.push(`${normalized} must render ShopeeIcon instead of an inline Shopee SVG`);
    }
  }
  return problems;
}

export const socialMarkupRuleNames = Object.values(SocialMarkupRule);
