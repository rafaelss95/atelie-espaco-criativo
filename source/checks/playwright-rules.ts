const EVALUATE_SOURCE_WINDOW = 4000;
export function playwrightProblems(filePath: string, text: string): readonly string[] {
  if (!isPlaywrightTest(filePath)) {
    return [];
  }
  const problems: string[] = [];
  if (/force\s*:\s*true/u.test(text)) {
    problems.push(`${filePath} forces a pointer action`);
  }
  if (/\bdispatchEvent\s*\(/u.test(text)) {
    problems.push(`${filePath} dispatches a synthetic event`);
  }
  if (/locator\(\s*['"`][.#[]/u.test(text)) {
    problems.push(`${filePath} uses a class or id locator`);
  }
  if (actionEvaluate(text)) {
    problems.push(`${filePath} uses evaluate for an action`);
  }
  return problems;
}

function isPlaywrightTest(filePath: string): boolean {
  const normalized = filePath.replaceAll("\\", "/");
  return normalized.includes("/site/tests/") && normalized.endsWith(".js");
}

const layoutReads = [
  "clientWidth",
  "getAnimations",
  "getBoundingClientRect",
  "getComputedStyle",
  "scrollWidth",
];

const layoutActions = ["classList", "click(", "dispatchEvent", "setAttribute", "setProperty"];

function actionEvaluate(text: string): boolean {
  for (const match of text.matchAll(/\.evaluate(?:All)?\s*\(/gu)) {
    const slice = evaluateSlice(text, match.index ?? 0);
    if (!isLayoutRead(slice)) {
      return true;
    }
  }
  return false;
}

function evaluateSlice(text: string, start: number): string {
  let depth = 0;
  let opened = false;
  const end = Math.min(text.length, start + EVALUATE_SOURCE_WINDOW);
  for (let index = start; index < end; index += 1) {
    const character = text.charAt(index);
    switch (character) {
      case "(": {
        depth += 1;
        opened = true;
        break;
      }
      case ")": {
        depth -= 1;
        if (opened && depth === 0) {
          return text.slice(start, index + 1);
        }
        break;
      }
    }
  }
  return text.slice(start, end);
}

function isLayoutRead(slice: string): boolean {
  if (!layoutReads.some((name) => slice.includes(name))) {
    return false;
  }
  return !layoutActions.some((name) => slice.includes(name));
}
