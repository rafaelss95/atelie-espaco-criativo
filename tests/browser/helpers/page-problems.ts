import type { ConsoleMessage, Page } from '@playwright/test';

const REVIEW_SCRIPT_PATH = '/local/review.js';

export function watchProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on('pageerror', (error) => {
    problems.push(error.message);
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !isReviewScript(message)) {
      problems.push(`${message.text()} ${message.location().url}`);
    }
  });
  return problems;
}

function isReviewScript(message: ConsoleMessage): boolean {
  return `${message.text()} ${message.location().url}`.includes(REVIEW_SCRIPT_PATH);
}
