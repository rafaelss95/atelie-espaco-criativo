import { documentProblems } from "#source/checks/accessibility-rules.ts";
import { productImageBuildProblems } from "#source/checks/product-image-rules.ts";

const REMOTE_LINK_TIMEOUT_IN_MILLISECONDS = 8000;
const root = new URL("../dist", import.meta.url);
const problems = [
  ...(await documentProblems(root.pathname, readStatus)),
  ...productImageBuildProblems(root.pathname),
];
if (problems.length > 0) {
  for (const problem of problems) {
    console.error(problem);
  }
  process.exitCode = 1;
}

async function readStatus(url: string): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, REMOTE_LINK_TIMEOUT_IN_MILLISECONDS);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });
    return response.status;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
