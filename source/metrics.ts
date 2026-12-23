import { isPreviewBuild, isPublishedBuild } from '#source/preview-build.ts';

const SAMPLE_SWITCH = 'on';
const publishedMetrics: Metrics = {
  adPixelIdentifier: null,
  recorderHost: 'https://us.i.posthog.com',
  recorderKey: null,
  visitsToken: null,
};
const previewMetrics: Metrics = {
  ...publishedMetrics,
  adPixelIdentifier: null,
  recorderKey: null,
  visitsToken: null,
};
export const sampleMetrics = {
  adPixelIdentifier: '123456789012345',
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

export function needsCookieNotice({ adPixelIdentifier, recorderKey }: Metrics): boolean {
  return adPixelIdentifier != null || recorderKey != null;
}

export function visitsBeacon({ visitsToken }: Metrics): string | null {
  return visitsToken == null ? null : JSON.stringify({ token: visitsToken });
}

export type Metrics = {
  adPixelIdentifier: string | null;
  recorderHost: string;
  recorderKey: string | null;
  visitsToken: string | null;
};

export type MetricsEnvironment = { SAMPLE_METRICS?: string; WORKERS_CI_BRANCH?: string };
