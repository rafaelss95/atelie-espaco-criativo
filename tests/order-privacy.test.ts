import { expect, test } from 'vitest';
import { labelOrderName } from '#source/copy.ts';
import { withoutOrderMessage, withoutOrderMessages } from '#source/order-privacy.ts';
import { whatsappMeHref } from '#source/whatsapp-href.ts';

const CHILD_NAME = "Helena D'Ávila (Lena)";
const ORDER_ADDRESS = whatsappMeHref(labelOrderName(CHILD_NAME));

test('an order link loses its message and keeps the rest', () => {
  expect(withoutOrderMessage(ORDER_ADDRESS)).toBe(whatsappMeHref());
  expect(withoutOrderMessage('school-label')).toBe('school-label');
});

test('an event loses the message of the order wherever it is', () => {
  const event = {
    event: '$autocapture',
    properties: {
      $elements: [{ attr__href: ORDER_ADDRESS }],
      $elements_chain: `a:attr__href="${ORDER_ADDRESS}"nth-child="1"`,
      $external_click_url: ORDER_ADDRESS,
      location: 'header',
    },
    uuid: 'event',
  };
  const safeEvent = withoutOrderMessages(event);
  expect(JSON.stringify(safeEvent)).not.toContain('Helena');
  expect(safeEvent?.properties).toMatchObject({
    $elements_chain: `a:attr__href="${whatsappMeHref()}"nth-child="1"`,
    location: 'header',
  });
});

test('a recording and a dropped event pass as they are', () => {
  const recording = { event: '$snapshot', properties: { $snapshot_data: [] }, uuid: 'recording' };
  expect(withoutOrderMessages(recording)).toBe(recording);
  expect(withoutOrderMessages(null)).toBeNull();
});
