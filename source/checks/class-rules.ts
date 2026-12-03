const stateCall = /classList\.(?:add|remove|toggle|contains)\(\s*["'`](?:is|has)-[a-z0-9-]+/u;
const stateSelector = /\.(?:is|has)-[a-z0-9-]+/u;
const stateToken = /^(?:is|has)-[a-z0-9-]+$/u;

export function classProblems(filePath: string, text: string): readonly string[] {
  const problems: string[] = [];
  if (isMarkup(filePath) || isScript(filePath)) {
    for (const match of text.matchAll(/class="([^"]*)"/gu)) {
      const tokens = (match[1] ?? "")
        .trim()
        .split(/\s+/u)
        .filter((token) => token.length > 0);
      if (tokens.length > 1) {
        problems.push(`${filePath} gives an element more than one class`);
      }
      if (tokens.some((token) => stateToken.test(token))) {
        problems.push(`${filePath} uses a state class`);
      }
    }
  }
  if (isScript(filePath) && stateCall.test(text)) {
    problems.push(`${filePath} uses a state class`);
  }
  if (filePath.endsWith(".css") && stateSelector.test(text)) {
    problems.push(`${filePath} uses a state class`);
  }
  return problems;
}

function isMarkup(filePath: string): boolean {
  return filePath.endsWith(".astro") || filePath.endsWith(".html");
}

function isScript(filePath: string): boolean {
  return (
    filePath.endsWith(".js") ||
    filePath.endsWith(".mjs") ||
    filePath.endsWith(".ts") ||
    filePath.endsWith(".tsx")
  );
}
