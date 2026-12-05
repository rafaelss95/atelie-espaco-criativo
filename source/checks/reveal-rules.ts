export function revealInteractionProblems(css: string): readonly string[] {
  const problems: string[] = [];
  const revealBlocks = css.match(/\.javascript\s+\[data-animate\][^{]*\{[^}]*\}/gu) || [];
  for (const block of revealBlocks) {
    if (/\bopacity:\s*0\b/u.test(block) || /\bvisibility:\s*hidden\b/u.test(block)) {
      problems.push(
        "Entrance animation rules for [data-animate] must not hide content with opacity or visibility",
      );
      break;
    }
  }
  const itemBlocks =
    css.match(/\.javascript\s+\[data-animate\]\s+\[data-reveal-item\][^{]*\{[^}]*\}/gu) || [];
  for (const block of itemBlocks) {
    if (
      /\bopacity:\s*0\b/u.test(block) ||
      /\bvisibility:\s*hidden\b/u.test(block) ||
      /\bpointer-events:\s*none\b/u.test(block)
    ) {
      problems.push(
        "Entrance animation rules for [data-reveal-item] must not gate interactivity with opacity, visibility, or pointer-events",
      );
      break;
    }
  }
  const gatedInteractive =
    /\[data-reveal-item\][^{]*(?:button|a)[^{]*\{[^}]*(?:opacity:\s*0|visibility:\s*hidden|pointer-events:\s*none)/u.test(
      css,
    );
  if (gatedInteractive) {
    problems.push(
      "Entrance animations must not gate buttons or links with opacity, visibility, or pointer-events",
    );
  }
  return problems;
}
