const legacyCopyKeyPattern = /\b(t\d{4})\b/u;
const camelCaseKeyPattern = /^[a-z][a-zA-Z0-9]*$/u;

export function copyKeyProblems(filePath: string, text: string): readonly string[] {
  if (!filePath.endsWith("copy.ts")) {
    return [];
  }
  const problems: string[] = [];
  const textBlock = text.match(/text:\s*\{([\s\S]*?)\n  \},/u);
  if (textBlock === null) {
    return problems;
  }
  const body = textBlock[1];
  if (body === undefined) {
    return problems;
  }
  for (const match of body.matchAll(/^\s+([A-Za-z0-9]+):/gmu)) {
    const key = match[1] ?? "";
    if (legacyCopyKeyPattern.test(key)) {
      problems.push(`${filePath} must rename legacy copy key ${key} to English camelCase`);
      continue;
    }
    if (!camelCaseKeyPattern.test(key)) {
      problems.push(`${filePath} copy key ${key} must be English camelCase`);
    }
  }
  return problems;
}
