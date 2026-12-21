import { expect, test } from 'vitest';
import * as copyText from '#source/copy.ts';
import { copy } from '#source/copy.ts';

const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;

test('keeps the shopper facing copy in one module', () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(copy.pages.home.canonical.startsWith('https://')).toBe(true);
  expect(copy.pages.catalog.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(Object.keys(copy.text).length).toBeGreaterThan(MINIMUM_COPY_KEY_COUNT);
});

test('writes one piece in the singular and more pieces in the plural', () => {
  expect(copyText.pieceCount(1)).toBe('1 peça');
  expect(copyText.pieceCount(5)).toBe('5 peças');
  expect(copyText.totalForQuantityLabel(1)).toBe('Total para 1 peça:');
  expect(copyText.totalPriceForQuantity(5)).toBe('Total: para 5 peças');
  expect(copyText.feedbackDetails('Kit Safari', 30, 'Aracaju/SE')).toBe(
    'Kit Safari • 30 peças • Aracaju/SE',
  );
});

test('writes one kit in the singular and more kits in the plural', () => {
  expect(copyText.openCartWithCountAriaLabel(1)).toBe('Abrir carrinho, 1 kit');
  expect(copyText.openCartWithCountAriaLabel(2)).toBe('Abrir carrinho, 2 kits');
});

test('writes the values into the cart and order messages', () => {
  expect(copyText.allFilterLabelWithCount(5)).toBe('Todos (5)');
  expect(copyText.cartMessageCoupon('FESTA10')).toBe('Cupom: FESTA10');
  expect(copyText.cartMessageEventDate('10/02/2027')).toBe('Data do evento: 10/02/2027');
  expect(copyText.cartMessageGender('Menina')).toBe('Gênero: Menina');
  expect(copyText.cartMessageItem(2, 'Kit Safari')).toBe('2. Kit Safari');
  expect(copyText.cartMessageProductQuantity('3')).toBe('Quantidade do produto: 3');
  expect(copyText.cartSummaryAge('5')).toBe('Idade: 5');
  expect(copyText.cartSummaryName('Ana')).toBe('Nome: Ana');
  expect(copyText.cartSummaryPieceCount('20')).toBe('Quantidade de peças: 20');
  expect(copyText.cartSummaryPostalCode('49010000')).toBe('CEP: 49010000');
  expect(copyText.productOrderLink('https://loja')).toBe('Página do produto: https://loja');
  expect(copyText.productOrderNotes('Azul')).toBe('Observações: Azul');
  expect(copyText.productOrderWhatsApp('Kit Safari')).toContain('Kit Safari');
  expect(copyText.shareKitGreeting('https://loja')).toBe('Olá! Olha este kit: https://loja');
  expect(copyText.whatsappFormLine('Nome', 'Ana')).toBe('• *Nome:* Ana');
});

test('writes the values into the prices, coupons and labels', () => {
  expect(copyText.couponAppliedMessage('10%')).toBe('Cupom aplicado · 10% de desconto');
  expect(copyText.couponDiscountOffer('10%')).toBe('10% de desconto');
  expect(copyText.couponDiscountPercentage(10)).toBe('10%');
  expect(copyText.currencyAmount('2,50')).toBe('R$ 2,50');
  expect(copyText.feedbackRatingAriaLabel(4, 5)).toBe('4 de 5 estrelas');
  expect(copyText.instagramHandleAriaLabel('@loja', 'Instagram')).toBe('@loja, Instagram');
  expect(copyText.perPiecePrice('R$ 2,50')).toBe('R$ 2,50 por peça');
  expect(copyText.shippingEstimate('Aracaju', 'R$ 10', 'R$ 20')).toContain('entre R$ 10 e R$ 20');
});
