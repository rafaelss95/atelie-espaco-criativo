import { expect, test } from 'vitest';
import { labelOrderName } from '#source/copy';
import { withoutOrderMessage, withoutOrderMessages } from '#source/order-privacy';
import { shop } from '#source/shop';
import { whatsappMeHref } from '#source/whatsapp-href';

const CHILD_NAME = "Helena D'Ávila (Lena)";
const ORDER_ADDRESS = whatsappMeHref(labelOrderName(CHILD_NAME));
const SAFE_ADDRESS = `https://wa.me/${shop.whatsapp}`;

test('an order link loses its message', () => {
  expect(withoutOrderMessage(ORDER_ADDRESS)).toBe(SAFE_ADDRESS);
});

test('a text without an order link stays the same', () => {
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
    $elements_chain: `a:attr__href="${SAFE_ADDRESS}"nth-child="1"`,
    location: 'header',
  });
});

test('a recording passes as it is', () => {
  const recording = { event: '$snapshot', properties: { $snapshot_data: [] }, uuid: 'recording' };
  expect(withoutOrderMessages(recording)).toBe(recording);
});

test('a dropped event stays dropped', () => {
  expect(withoutOrderMessages(null)).toBeNull();
});
