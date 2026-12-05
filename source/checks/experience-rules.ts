import { readFileSync } from "node:fs";
import { relative, join } from "node:path";
import { isAstroFile } from "#source/checks/file-kinds.ts";
import { listFiles } from "#source/checks/files.ts";

const EXPECTED_FEEDBACK_COUNT = 9;

function read(root: string, relativePath: string): string {
  return readFileSync(join(root, relativePath), "utf8");
}

export function experienceProblems(root: string): readonly string[] {
  const problems: string[] = [];
  for (const filePath of listFiles(join(root, "src"))) {
    if (isAstroFile(filePath) && /<img\b/gu.test(readFileSync(filePath, "utf8"))) {
      problems.push(`${relative(root, filePath)} must use Astro Image instead of img`);
    }
  }
  const home = read(root, "src/pages/index.astro");
  const navigation = read(root, "src/components/SiteNavigation.astro");
  const catalogPicker = read(root, "src/components/CatalogProductColorPicker.astro");
  const copy = read(root, "source/copy.ts");
  const script = read(root, "src/scripts/shop.ts");
  const styles = read(root, "src/styles/main.css");
  if (!/class="composer-section"[\s\S]*?data-part="theme-board"[\s\S]*?hidden=""/.test(home)) {
    problems.push("home theme editor must remain removed from the visible page");
  }
  if (navigation.includes('data-scroll="theme-board"')) {
    problems.push("navigation must not link to the removed theme editor");
  }
  if (catalogPicker.includes("<ColorPicker")) {
    problems.push("catalog product cards must not render color pickers");
  }
  for (const imagePath of [
    "/assets/products/03-boys-adventure.svg",
    "/assets/products/05-baptism-kit.svg",
  ]) {
    const imagePattern = new RegExp(
      `<Image[\\s\\S]*?loading="eager"[\\s\\S]*?src="${imagePath}"`,
      "u",
    );
    if (!imagePattern.test(home)) {
      problems.push(`above-the-fold image ${imagePath} must load eagerly`);
    }
  }
  if (!styles.includes(".product-personal .background-field")) {
    problems.push("product color controls must have an explicit removal rule");
  }
  if (!home.includes('data-carousel="feedback"') || !home.includes('class="carousel-track"')) {
    problems.push("feedbacks must use the carousel track markup");
  }
  if (!script.includes('root.querySelector(".carousel-track")')) {
    problems.push("feedback carousel must duplicate its track for a continuous loop");
  }
  if (script.includes('".testimonial-card",')) {
    problems.push("testimonial cards must not use the section reveal transform");
  }
  if (!styles.includes(".faq-item[open][data-closing] summary::after")) {
    problems.push("FAQ closing state must override the open icon state");
  }
  if (!styles.includes(".javascript [data-animate] .faq-item:hover")) {
    problems.push("FAQ hover must override the generic reveal transform");
  }
  if (!script.includes("const canFitLeft") || !script.includes('tipPositionName = "left"')) {
    problems.push("tooltips must calculate a left fallback from viewport space");
  }
  if (copy.includes("A Milene, de Aracaju")) {
    problems.push("feedback copy must not expose an awkward personal location aside");
  }
  const feedbackMetaLines = copy.match(/testimonialMeta[A-Za-z]+:\s*"[^"]+"/g) ?? [];
  if (
    feedbackMetaLines.length < EXPECTED_FEEDBACK_COUNT ||
    feedbackMetaLines.some((line) => !/\b(?:pieces|units|unidades|peças)\b/.test(line))
  ) {
    problems.push("feedback metadata must include the order quantity");
  }
  return problems;
}
