import type { CaptureResult } from 'posthog-js';
import { isPayload } from '#source/api-payload.ts';

const ORDER_MESSAGE_PATTERN = /\?text=[^\s"'<>\\]*/gu;
const RECORDING_EVENT_NAME = '$snapshot';

export function withoutOrderMessage(text: string): string {
  return text.replaceAll(ORDER_MESSAGE_PATTERN, '');
}

export function withoutOrderMessages(event: CaptureResult | null): CaptureResult | null {
  if (event == null || event.event === RECORDING_EVENT_NAME) {
    return event;
  }
  const properties: unknown = JSON.parse(withoutOrderMessage(JSON.stringify(event.properties)));
  return isPayload(properties) ? { ...event, properties } : null;
}
