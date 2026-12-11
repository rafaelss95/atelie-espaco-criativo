import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const FOLLOWING_FUNCTION_SKIP = 10;
const REQUIRED_SLIDE_DECLARATIONS = 2;
const sharedSlide = "transition: transform var(--cart-slide-duration) var(--cart-slide-easing)";

export function cartMotionProblems(filePath: string, text: string): readonly string[] {
  if (filePath.endsWith(join("src", "styles", "main.css"))) {
    const componentPath = join(dirname(filePath), "..", "components", "CartPanel.astro");
    const edgePath = join(dirname(filePath), "..", "components", "CartEdge.astro");
    const componentStyle = readOptional(componentPath);
    const edgeStyle = readOptional(edgePath);
    return cssCartProblems(filePath, `${text}\n${componentStyle}\n${edgeStyle}`);
  }
  if (filePath.endsWith(join("src", "components", "CartPanel.astro"))) {
    const mainPath = join(dirname(filePath), "..", "styles", "main.css");
    const edgePath = join(dirname(filePath), "CartEdge.astro");
    const globalStyle = readOptional(mainPath);
    const edgeStyle = readOptional(edgePath);
    return cssCartProblems(filePath, `${globalStyle}\n${text}\n${edgeStyle}`);
  }
  if (filePath.endsWith(join("src", "components", "CartEdge.astro"))) {
    const panelPath = join(dirname(filePath), "CartPanel.astro");
    const panelStyle = readOptional(panelPath);
    return cssCartProblems(filePath, `${text}\n${panelStyle}`);
  }
  if (filePath.endsWith(join("src", "scripts", "shop-cart-panel.ts"))) {
    return scriptCartProblems(filePath, text);
  }
  return [];
}

function readOptional(filePath: string): string {
  return existsSync(filePath) ? readFileSync(filePath, "utf8") : "";
}

function cssCartProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  if (count(text, sharedSlide) < REQUIRED_SLIDE_DECLARATIONS) {
    problems.push(`${filePath} slides the cart edge apart from the panel`);
  }
  if (
    !text.includes("translate3d(0, -50%, 0)") ||
    !text.includes("translate3d(var(--cart-panel-width), -50%, 0)") ||
    !text.includes("translate3d(0, 0, 0)") ||
    !text.includes("translate3d(var(--cart-panel-width), 0, 0)")
  ) {
    problems.push(`${filePath} slides the cart edge apart from the panel`);
  }
  if (/\.cart-edge(?::active|\[data-active\])\s*\{[^}]*transform:/u.test(text)) {
    problems.push(`${filePath} lets the press animation pull the cart edge off the panel`);
  }
  for (const rule of text.split("}")) {
    const selector = rule.split("{")[0] ?? "";
    if (
      selector.includes(".cart-edge") &&
      selector.includes("data-open") &&
      selector.includes("data-closing")
    ) {
      problems.push(`${filePath} keeps the cart edge still while the cart closes`);
    }
  }
  return problems;
}

function scriptCartProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  const closeCart = closeCartBody(text);
  if (
    !closeCart.includes('setAttribute("data-closing", "")') ||
    !closeCart.includes("transitionend")
  ) {
    problems.push(`${filePath} removes the cart before the slide ends`);
  }
  if (/removeAttribute\(\s*"data-closing"/u.test(closeCart)) {
    problems.push(`${filePath} drops the cart closing state before the slide ends`);
  }
  return problems;
}

function closeCartBody(text: string): string {
  const start = text.indexOf("function closeCart");
  if (start < 0) {
    return "";
  }
  const next = text.indexOf("\n  function ", start + FOLLOWING_FUNCTION_SKIP);
  if (next < 0) {
    return text.slice(start);
  }
  return text.slice(start, next);
}

function count(text: string, needle: string): number {
  let found = 0;
  let index = 0;
  while (index >= 0) {
    index = text.indexOf(needle, index);
    if (index < 0) {
      break;
    }
    found += 1;
    index += needle.length;
  }
  return found;
}
