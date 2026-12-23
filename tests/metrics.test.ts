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

test('a preview and a local build measure nothing', () => {
  for (const environment of [
    {},
    { WORKERS_CI_BRANCH: '' },
    { WORKERS_CI_BRANCH: 'cursor/new-look' },
  ]) {
    const metrics = metricsFor(environment);
    expect(needsCookieNotice(metrics)).toBe(false);
    expect(visitsBeacon(metrics)).toBeNull();
  }
});

test('a preview shows the texts of every metric and the published site only the ones in use', () => {
  expect(describedMetrics({ WORKERS_CI_BRANCH: 'cursor/new-look' })).toEqual(sampleMetrics);
  for (const environment of [{}, { WORKERS_CI_BRANCH: 'main' }]) {
    expect(describedMetrics(environment)).toEqual(metricsFor(environment));
  }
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

test('the switch of the browser tests turns every metric on', () => {
  const metrics = metricsFor({ SAMPLE_METRICS: 'on' });
  expect(needsCookieNotice(metrics)).toBe(true);
  expect(visitsBeacon(metrics)).toBe(`{"token":"${sampleMetrics.visitsToken}"}`);
});

test('the notice shows only for the metrics that need an answer', () => {
  const visitsOnly = { ...sampleMetrics, adPixelIdentifier: null, recorderKey: null };
  expect(needsCookieNotice(visitsOnly)).toBe(false);
  expect(needsCookieNotice({ ...visitsOnly, recorderKey: 'key' })).toBe(true);
});

test('the privacy policy names only the metrics in use', () => {
  const off = privacyTopics(metricsFor({})).map(({ title }) => title);
  expect(off).toEqual([copy.text.privacyOrderTitle, copy.text.privacyDeviceTitle]);
  const all = privacyTopics(sampleMetrics).map(({ title }) => title);
  expect(all).toEqual([
    copy.text.privacyVisitsTitle,
    copy.text.privacyRecorderTitle,
    copy.text.privacyAdsTitle,
    copy.text.privacyOrderTitle,
    copy.text.privacyDeviceTitle,
  ]);
});
