import { isPreviewBuild, isPublishedBuild } from '#source/preview-build';

const SAMPLE_SWITCH = 'on';
const publishedMetrics: Metrics = {
  recorderHost: 'https://us.i.posthog.com',
  recorderKey: 'phc_nMGsWto9B4ytp6hiiLKtbrTUgFwqMUsvHtH9WS5q5mgK',
  visitsToken: '8fa3f8d1e81e44c0a447b8bcf63b941e',
};
const previewMetrics: Metrics = { ...publishedMetrics, recorderKey: null, visitsToken: null };
export const sampleMetrics = {
  recorderHost: 'https://us.i.posthog.com',
  recorderKey: 'sample-recorder-key',
  visitsToken: 'sample-visits-token',
} as const satisfies Metrics;

export function describedMetrics(environment: MetricsEnvironment): Metrics {
  return isPreviewBuild(environment.WORKERS_CI_BRANCH) ? sampleMetrics : metricsFor(environment);
}

export function metricsFor({ SAMPLE_METRICS, WORKERS_CI_BRANCH }: MetricsEnvironment): Metrics {
  if (SAMPLE_METRICS === SAMPLE_SWITCH) {
    return sampleMetrics;
  }
  return isPublishedBuild(WORKERS_CI_BRANCH) ? publishedMetrics : previewMetrics;
}

export function needsCookieBanner({ recorderKey }: Metrics): boolean {
  return recorderKey != null;
}

export function visitsBeacon({ visitsToken }: Metrics): string | null {
  return visitsToken == null ? null : JSON.stringify({ token: visitsToken });
}

export type Metrics = {
  recorderHost: string;
  recorderKey: string | null;
  visitsToken: string | null;
};

export type MetricsEnvironment = { SAMPLE_METRICS?: string; WORKERS_CI_BRANCH?: string };
