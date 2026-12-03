export enum CommitType {
  Build = "build",
  ContinuousIntegration = "ci",
  Documentation = "docs",
  Feature = "feat",
  Fix = "fix",
  Performance = "perf",
  Refactor = "refactor",
  Revert = "revert",
  Style = "style",
  Test = "test",
}

export function commitTypeTokens(): readonly string[] {
  return Object.values(CommitType);
}

export function isConventionalCommitSubject(subject: string): boolean {
  const tokens = commitTypeTokens().join("|");
  const pattern = new RegExp(`^(?:${tokens})(?:\\([a-z0-9-]+\\))?!?: .+`);
  return pattern.test(subject);
}
