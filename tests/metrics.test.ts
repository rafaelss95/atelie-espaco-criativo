import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import {
  describedMetrics,
  metricsFor,
  needsCookieBanner,
  sampleMetrics,
  visitsBeacon,
} from '#source/metrics';
import { privacyTopics } from '#source/privacy-topics';

const unmeasuredBuilds = [
  { environment: {}, name: 'a local build' },
  { environment: { WORKERS_CI_BRANCH: '' }, name: 'a build with an empty branch' },
  { environment: { WORKERS_CI_BRANCH: 'cursor/new-look' }, name: 'a preview' },
] as const;
const visitsOnly = { ...sampleMetrics, recorderKey: null } as const;

test.each(unmeasuredBuilds)('$name records no visit', ({ environment }) => {
  expect(needsCookieBanner(metricsFor(environment))).toBe(false);
});

test.each(unmeasuredBuilds)('$name counts no visit', ({ environment }) => {
  expect(visitsBeacon(metricsFor(environment))).toBeNull();
});

test('a preview shows the texts of every metric', () => {
  expect(describedMetrics({ WORKERS_CI_BRANCH: 'cursor/new-look' })).toStrictEqual(sampleMetrics);
});

test('a local build shows only the texts of the metrics in use', () => {
  expect(describedMetrics({})).toStrictEqual(metricsFor({}));
});

test('the published site shows only the texts of the metrics in use', () => {
  const environment = { WORKERS_CI_BRANCH: 'main' };
  expect(describedMetrics(environment)).toStrictEqual(metricsFor(environment));
});

test('no sample identifier reaches the published site', () => {
  const published = Object.values(metricsFor({ WORKERS_CI_BRANCH: 'main' }));
  for (const sample of [sampleMetrics.recorderKey, sampleMetrics.visitsToken]) {
    expect(published).not.toContain(sample);
  }
});

test('the switch of the browser tests turns the count of visits on', () => {
  const beacon = visitsBeacon(metricsFor({ SAMPLE_METRICS: 'on' }));
  expect(beacon).toBe(`{"token":"${sampleMetrics.visitsToken}"}`);
});

test('the count of visits alone needs no notice', () => {
  expect(needsCookieBanner(visitsOnly)).toBe(false);
});

test('the recorder needs the notice', () => {
  expect(needsCookieBanner({ ...visitsOnly, recorderKey: 'key' })).toBe(true);
});

test('the privacy policy without metrics speaks of the order and the device', () => {
  const titles = privacyTopics(metricsFor({})).map(({ title }) => title);
  expect(titles).toStrictEqual([copy.text.privacyOrderTitle, copy.text.privacyDeviceTitle]);
});

test('the privacy policy names every metric in use', () => {
  const titles = privacyTopics(sampleMetrics).map(({ title }) => title);
  expect(titles).toStrictEqual([
    copy.text.privacyVisitsTitle,
    copy.text.privacyRecorderTitle,
    copy.text.privacyOrderTitle,
    copy.text.privacyDeviceTitle,
  ]);
});
