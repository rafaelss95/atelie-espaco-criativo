import { expect, test } from 'vitest';
import { copy } from '#source/copy.ts';
import {
  describedMetrics,
  metricsFor,
  needsCookieNotice,
  sampleMetrics,
  visitsBeacon,
} from '#source/metrics.ts';
import { privacyTopics } from '#source/privacy-topics.ts';

const unmeasuredBuilds = [
  { environment: {}, name: 'a local build' },
  { environment: { WORKERS_CI_BRANCH: '' }, name: 'a build with an empty branch' },
  { environment: { WORKERS_CI_BRANCH: 'cursor/new-look' }, name: 'a preview' },
] as const;
const visitsOnly = { ...sampleMetrics, adPixelIdentifier: null, recorderKey: null } as const;

test.each(unmeasuredBuilds)('$name asks nothing', ({ environment }) => {
  expect(needsCookieNotice(metricsFor(environment))).toBe(false);
});

test.each(unmeasuredBuilds)('$name counts no visit', ({ environment }) => {
  expect(visitsBeacon(metricsFor(environment))).toBeNull();
});

test('a preview shows the texts of every metric', () => {
  expect(describedMetrics({ WORKERS_CI_BRANCH: 'cursor/new-look' })).toEqual(sampleMetrics);
});

test('a local build shows only the texts of the metrics in use', () => {
  expect(describedMetrics({})).toEqual(metricsFor({}));
});

test('the published site shows only the texts of the metrics in use', () => {
  const environment = { WORKERS_CI_BRANCH: 'main' };
  expect(describedMetrics(environment)).toEqual(metricsFor(environment));
});

test('no sample identifier reaches the published site', () => {
  const published = Object.values(metricsFor({ WORKERS_CI_BRANCH: 'main' }));
  for (const sample of [
    sampleMetrics.adPixelIdentifier,
    sampleMetrics.recorderKey,
    sampleMetrics.visitsToken,
  ]) {
    expect(published).not.toContain(sample);
  }
});

test('the switch of the browser tests turns the notice on', () => {
  expect(needsCookieNotice(metricsFor({ SAMPLE_METRICS: 'on' }))).toBe(true);
});

test('the switch of the browser tests turns the count of visits on', () => {
  const beacon = visitsBeacon(metricsFor({ SAMPLE_METRICS: 'on' }));
  expect(beacon).toBe(`{"token":"${sampleMetrics.visitsToken}"}`);
});

test('the count of visits alone needs no notice', () => {
  expect(needsCookieNotice(visitsOnly)).toBe(false);
});

test('the recorder needs the notice', () => {
  expect(needsCookieNotice({ ...visitsOnly, recorderKey: 'key' })).toBe(true);
});

test('the ad pixel needs the notice', () => {
  expect(needsCookieNotice({ ...visitsOnly, adPixelIdentifier: '1' })).toBe(true);
});

test('the privacy policy without metrics speaks of the order and the device', () => {
  const titles = privacyTopics(metricsFor({})).map(({ title }) => title);
  expect(titles).toEqual([copy.text.privacyOrderTitle, copy.text.privacyDeviceTitle]);
});

test('the privacy policy names every metric in use', () => {
  const titles = privacyTopics(sampleMetrics).map(({ title }) => title);
  expect(titles).toEqual([
    copy.text.privacyVisitsTitle,
    copy.text.privacyRecorderTitle,
    copy.text.privacyAdsTitle,
    copy.text.privacyOrderTitle,
    copy.text.privacyDeviceTitle,
  ]);
});
