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

function actionEvaluate(text: string): boolean {
  for (const match of text.matchAll(/\.evaluate(?:All)?\s*\(/gu)) {
    const slice = text.slice(match.index ?? 0, (match.index ?? 0) + 500);
    if (!slice.includes("getAnimations")) {
      return true;
    }
  }
  return false;
}
