import type { PostHog } from 'posthog-js/dist/module.slim';
import { AnalyticsExtensions, SessionReplayExtensions } from 'posthog-js/dist/extension-bundles';
import { posthog } from 'posthog-js/dist/module.slim';
import { withoutOrderMessage, withoutOrderMessages } from '#source/order-privacy';

export function openRecorderClient(
  { host, key }: RecorderOptions,
  distinctID: string | null,
  canCapture: () => boolean,
): PostHog {
  posthog.init(key, {
    __extensionClasses: { ...AnalyticsExtensions, ...SessionReplayExtensions },
    api_host: host,
    before_send: (event) => (canCapture() ? withoutOrderMessages(event) : null),
    bootstrap: distinctID == null ? {} : { distinctID, isIdentifiedID: false },
    defaults: '2026-08-30',
    disable_surveys: true,
    persistence: 'memory',
    person_profiles: 'never',
    session_recording: {
      maskAllInputs: true,
      maskAttributeFn: (_name, value) => withoutOrderMessage(value),
      maskTextSelector: '[data-private]',
    },
  });
  if (posthog.has_opted_out_capturing()) {
    posthog.opt_in_capturing({ captureEventName: false });
  }
  return posthog;
}

export type RecorderOptions = { host: string; key: string };
