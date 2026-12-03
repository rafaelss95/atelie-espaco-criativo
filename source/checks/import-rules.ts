export function relativeImportProblems(filePath: string, text: string): readonly string[] {
  const pattern =
    /(?:\bfrom\s+|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*|@import\s+(?:url\(\s*)?)["'](\.\.?\/[^"']+)["']/gu;
  const problems: string[] = [];
  for (const match of text.matchAll(pattern)) {
    const specifier = match[1];
    if (specifier === undefined) {
      continue;
    }
    problems.push(`${filePath} uses a relative import ${specifier}`);
  }
  return problems;
}
