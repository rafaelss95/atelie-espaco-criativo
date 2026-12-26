import { expect, test } from 'vitest';
import { pickupSentence, shop } from '#source/shop';

test('tells where and when a pickup happens', () => {
  const sentence = pickupSentence();
  expect(sentence).toContain(shop.address.condominium);
  expect(sentence).toContain('das 9h às 18h30');
  expect(sentence).toContain('hora marcada');
});
