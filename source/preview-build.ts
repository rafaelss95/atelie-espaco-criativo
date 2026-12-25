const PUBLISHED_BRANCH = 'main';

export function isPreviewBuild(branch: string | undefined): branch is string {
  return branch != null && branch.length > 0 && branch !== PUBLISHED_BRANCH;
}

export function isPublishedBuild(branch: string | undefined): boolean {
  return branch === PUBLISHED_BRANCH;
}
