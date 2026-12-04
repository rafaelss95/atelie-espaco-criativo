import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const stylePath = join("src", "styles", "site.css");

export function controlBorderProblems(root: string): readonly string[] {
  const filePath = join(root, stylePath);
  if (!existsSync(filePath)) {
    return [];
  }
  const style = readFileSync(filePath, "utf8");
  const problems: string[] = [];
  if (!style.includes("--color-neutral-225: #8f7f86")) {
    problems.push("light control border must use --color-neutral-225");
  }
  if (!style.includes("--color-neutral-176: #8a7880")) {
    problems.push("dark control border must use --color-neutral-176");
  }
  if (!style.includes("--color-control-border: var(--color-neutral-225)")) {
    problems.push("light theme must set --color-control-border to --color-neutral-225");
  }
  if (!style.includes("--color-control-border: var(--color-neutral-176)")) {
    problems.push("dark theme must set --color-control-border to --color-neutral-176");
  }
  if (!style.includes(".menu-toggle") || !menuToggleUsesControlBorder(style)) {
    problems.push("menu-toggle must use --color-control-border");
  }
  if (
    !style.includes('.button[data-kind="secondary"]') ||
    !secondaryButtonUsesControlBorder(style)
  ) {
    problems.push("secondary buttons must use --color-control-border");
  }
  if (!style.includes(".filter-chip") || !filterChipUsesControlBorder(style)) {
    problems.push("filter chips must use --color-control-border");
  }
  if (!fieldFocusUsesSolidRing(style)) {
    problems.push("field focus must use a solid accent outline ring");
  }
  return problems;
}

function fieldFocusUsesSolidRing(style: string): boolean {
  const focusBlock = style.slice(style.indexOf(".field input:focus,"), style.indexOf(".custom-select {"));
  return (
    focusBlock.includes("outline: 0.125rem solid var(--color-accent)") &&
    focusBlock.includes("outline-offset: 0.125rem") &&
    !focusBlock.includes("var(--color-control-focus-halo)")
  );
}

function filterChipUsesControlBorder(style: string): boolean {
  const match = /\.filter-chip\s*\{[^}]*\}/u.exec(style);
  if (match === null) {
    return false;
  }
  return match[0].includes("var(--color-control-border)");
}

function menuToggleUsesControlBorder(style: string): boolean {
  const match = /\.menu-toggle\s*\{[^}]*\}/u.exec(style);
  if (match === null) {
    return false;
  }
  return match[0].includes("var(--color-control-border)");
}

function secondaryButtonUsesControlBorder(style: string): boolean {
  const match = /\.button\[data-kind="secondary"\]\s*\{[^}]*\}/u.exec(style);
  if (match === null) {
    return false;
  }
  return match[0].includes("var(--color-control-border)");
}
