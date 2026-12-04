import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const stylePath = join("src", "styles", "main.css");
const WHATSAPP_SELECTOR_PATTERN = /whatsapp/iu;
const ROSE_OR_ACCENT_TOKEN_PATTERN = /var\(--color-(?:rose|accent)[a-z0-9-]*\)/u;
const RAW_MINT_TOKEN_PATTERN = /var\(--color-mint-[a-z0-9-]*\)/u;
const WHATSAPP_TOKEN_DEFINITION_PATTERN = /^\s*--color-whatsapp(?:-[a-z]+)*\s*:/u;
const CSS_RULE_PATTERN = /([^{}]+)\{([^{}]*)\}/gu;
const REQUIRED_WHATSAPP_TOKENS = [
  "--color-whatsapp",
  "--color-whatsapp-hover",
  "--color-whatsapp-icon",
] as const;

export function whatsAppColorProblems(root: string): readonly string[] {
  const filePath = join(root, stylePath);
  if (!existsSync(filePath)) {
    return [];
  }
  const style = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  for (const token of REQUIRED_WHATSAPP_TOKENS) {
    if (!style.includes(`${token}:`)) {
      problems.push(`${stylePath} must define the ${token} palette token`);
    }
  }
  for (const match of style.matchAll(CSS_RULE_PATTERN)) {
    const selector = (match[1] ?? "").trim();
    const body = match[2] ?? "";
    if (!WHATSAPP_SELECTOR_PATTERN.test(selector) || selector.includes("button-buy-whatsapp")) {
      continue;
    }
    for (const declaration of body.split(";")) {
      if (WHATSAPP_TOKEN_DEFINITION_PATTERN.test(declaration)) {
        continue;
      }
      if (ROSE_OR_ACCENT_TOKEN_PATTERN.test(declaration)) {
        problems.push(
          `${stylePath} styles WhatsApp with a rose or accent token in "${selector.replace(/\s+/gu, " ")}"; use var(--color-whatsapp)`,
        );
      }
      if (
        RAW_MINT_TOKEN_PATTERN.test(declaration) &&
        /^\s*(?:background|background-color|color)\s*:/u.test(declaration)
      ) {
        problems.push(
          `${stylePath} styles WhatsApp with a raw mint token in "${selector.replace(/\s+/gu, " ")}"; use var(--color-whatsapp)`,
        );
      }
    }
  }
  return problems;
}
