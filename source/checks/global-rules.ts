import { isAstroFile } from "#source/checks/file-kinds.ts";

type GlobalEscape = {
  prefix: string;
  reason: string;
};

const globalEscapes: readonly GlobalEscape[] = [
  { prefix: ".art-", reason: "the preview artwork is rendered by a slot" },
  { prefix: ".cart-", reason: "cart controls are rendered by the cart runtime" },
  { prefix: ".fixed-tip", reason: "the tooltip is created by runtime code" },
  { prefix: ".float-field", reason: "the input is rendered through a component slot" },
  {
    prefix: ".theme-icon",
    reason: "theme icons are shared between the toggle and runtime animation",
  },
  { prefix: ":root", reason: "the selector targets document-level runtime state" },
  { prefix: "[data-", reason: "the selector targets runtime-generated state" },
];

export function globalProblems(filePath: string, text: string): readonly string[] {
  if (!isAstroFile(filePath)) {
    return [];
  }
  const problems: string[] = [];
  let searchStart = 0;
  while (searchStart < text.length) {
    const start = text.indexOf(":global(", searchStart);
    if (start < 0) {
      break;
    }
    const end = closingParenthesis(text, start + ":global(".length);
    if (end == null) {
      problems.push(`${filePath}:${lineNumber(text, start)} malformed :global escape`);
      break;
    }
    const selector = text.slice(start + ":global(".length, end).trim();
    const escape = globalEscapes.find(({ prefix }) => selector.startsWith(prefix));
    if (escape == null) {
      problems.push(
        `${filePath}:${lineNumber(text, start)} :global is not approved for ${selector}`,
      );
    }
    searchStart = end + 1;
  }
  return problems;
}

function closingParenthesis(text: string, start: number): number | null {
  let depth = 1;
  for (let index = start; index < text.length; index += 1) {
    switch (text[index]) {
      case "(": {
        depth += 1;
        break;
      }
      case ")": {
        depth -= 1;
        if (depth === 0) {
          return index;
        }
        break;
      }
    }
  }
  return null;
}

function lineNumber(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}
