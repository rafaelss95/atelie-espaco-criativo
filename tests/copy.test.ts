import { expect, test } from 'vitest';
import {
  aboutUsCraftsmanshipParagraph,
  agePlaceholderExample,
  allFilterLabelWithCount,
  cartMessageCoupon,
  cartMessageEventDate,
  cartMessageGender,
  cartMessageItem,
  cartMessageProductQuantity,
  cartSummaryAge,
  cartSummaryName,
  cartSummaryPieceCount,
  cartSummaryPostalCode,
  copy,
  couponAppliedMessage,
  couponDiscountOffer,
  couponDiscountPercentage,
  currencyAmount,
  faqAnyThemeAnswer,
  faqArtApprovalAnswer,
  faqCancellationAnswer,
  faqPaymentAnswer,
  faqProductionTimeAnswer,
  faqShippingBrazilAnswer,
  faqStudioLocationAnswer,
  feedbackDetails,
  feedbackRatingAriaLabel,
  incompletePostalCodeMessage,
  incompletePostalCodeTooltip,
  instagramHandleAriaLabel,
  openCartWithCountAriaLabel,
  perPiecePrice,
  pieceCount,
  productOrderLink,
  productOrderNotes,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelPictureAlt,
  schoolLabelSchool,
  schoolLabelTheme,
  shareKitGreeting,
  shippingEstimate,
  totalForQuantityLabel,
  whatsappFormLine,
} from '#source/copy.ts';

const DISCOUNT_PERCENTAGE = 10;
const FEEDBACK_PIECE_COUNT = 30;
const FULL_PAYMENT_IN_PERCENT = 100;
const HALF_PAYMENT_IN_PERCENT = 50;
const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;
const ORDER_LIMIT_IN_REAIS = 150;
const PAIR = 2;
const RATING = 4;
const SEVERAL = 5;

test('keeps the shopper facing copy in one module', () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(copy.pages.home.canonical.startsWith('https://')).toBe(true);
  expect(copy.pages.catalog.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(Object.keys(copy.text).length).toBeGreaterThan(MINIMUM_COPY_KEY_COUNT);
});

test('writes one piece in the singular and more pieces in the plural', () => {
  expect(pieceCount(1)).toBe('1 peça');
  expect(pieceCount(SEVERAL)).toBe('5 peças');
  expect(totalForQuantityLabel(1)).toBe('Total para 1 peça:');
  expect(feedbackDetails('Kit Safari', FEEDBACK_PIECE_COUNT, 'Aracaju/SE')).toBe(
    'Kit Safari • 30 peças • Aracaju/SE',
  );
});

test('writes one kit in the singular and more kits in the plural', () => {
  expect(openCartWithCountAriaLabel(1)).toBe('Carrinho, 1 kit');
  expect(openCartWithCountAriaLabel(PAIR)).toBe('Carrinho, 2 kits');
});

test('writes the values into the cart and order messages', () => {
  expect(allFilterLabelWithCount(SEVERAL)).toBe('Todos (5)');
  expect(cartMessageCoupon('FESTA10')).toBe('Cupom: FESTA10');
  expect(cartMessageEventDate('10/02/2027')).toBe('Data do evento: 10/02/2027');
  expect(cartMessageGender('Menina')).toBe('Gênero: Menina');
  expect(cartMessageItem(PAIR, 'Kit Safari')).toBe('2. Kit Safari');
  expect(cartMessageProductQuantity('3')).toBe('Quantidade do produto: 3');
  expect(cartSummaryAge('5')).toBe('Idade: 5');
  expect(cartSummaryName('Ana')).toBe('Nome: Ana');
  expect(cartSummaryPieceCount('20')).toBe('Quantidade de peças: 20');
  expect(cartSummaryPostalCode('49010000')).toBe('CEP: 49010000');
  expect(productOrderLink('https://loja')).toBe('Página do produto: https://loja');
  expect(productOrderNotes('Azul')).toBe('Observações: Azul');
  expect(productOrderWhatsApp('Kit Safari')).toContain('Kit Safari');
  expect(shareKitGreeting('https://loja')).toBe('Olá! Olha este kit: https://loja');
  expect(whatsappFormLine('Nome', 'Ana')).toBe('• *Nome:* Ana');
});

test('writes the values into the prices, coupons and labels', () => {
  expect(couponAppliedMessage('10%')).toBe('Cupom aplicado · 10% de desconto');
  expect(couponDiscountOffer('10%')).toBe('10% de desconto');
  expect(couponDiscountPercentage(DISCOUNT_PERCENTAGE)).toBe('10%');
  expect(currencyAmount('2,50')).toBe('R$ 2,50');
  expect(feedbackRatingAriaLabel(RATING, SEVERAL)).toBe('4 de 5 estrelas');
  expect(instagramHandleAriaLabel('@loja', 'Instagram')).toBe('@loja, Instagram');
  expect(perPiecePrice('R$ 2,50')).toBe('R$ 2,50 por peça');
  expect(shippingEstimate('Aracaju', 'R$ 10', 'R$ 20')).toContain('entre R$ 10 e R$ 20');
});

test('writes the terms of an order into the answers', () => {
  expect(faqAnyThemeAnswer(FULL_PAYMENT_IN_PERCENT)).toContain('offset 100g');
  expect(faqArtApprovalAnswer(SEVERAL, HALF_PAYMENT_IN_PERCENT)).toContain('5 dias após os 50%');
  expect(faqCancellationAnswer(1, DISCOUNT_PERCENTAGE)).toContain('Até 1 dia antes');
  expect(faqCancellationAnswer(1, DISCOUNT_PERCENTAGE)).toContain('devolve 10% da entrada');
  expect(faqPaymentAnswer(HALF_PAYMENT_IN_PERCENT, ORDER_LIMIT_IN_REAIS, RATING)).toContain(
    'Pedido abaixo de R$ 150 é pago inteiro antes. Pagamento total antecipado tem 4% de desconto.',
  );
  expect(faqProductionTimeAnswer(FEEDBACK_PIECE_COUNT, SEVERAL, HALF_PAYMENT_IN_PERCENT)).toContain(
    'no mínimo 30 dias antes',
  );
  expect(faqShippingBrazilAnswer(FULL_PAYMENT_IN_PERCENT)).toContain('é pago 100% antes');
  expect(faqStudioLocationAnswer('10')).toContain('Avenida Tancredo Neves, 10, Ponto Novo');
});

test('writes the values into the examples and hints of the forms', () => {
  expect(aboutUsCraftsmanshipParagraph(PAIR)).toContain('cada aplique 2D em camadas');
  expect(agePlaceholderExample(1)).toBe('Ex.: 1 ano');
  expect(incompletePostalCodeMessage(SEVERAL)).toBe('Digite o CEP com 5 números.');
  expect(incompletePostalCodeTooltip(SEVERAL)).toBe('Digite o CEP com 5 números para calcular.');
});

test('names the details of a school label', () => {
  expect(schoolLabelClass('Jardim')).toBe('Turma: Jardim');
  expect(schoolLabelPictureAlt('Coala')).toBe(
    'Cartelas de etiquetas escolares e chaveiro com o tema Coala',
  );
  expect(schoolLabelSchool('Escola Azul')).toBe('Escola: Escola Azul');
  expect(schoolLabelTheme('Coala')).toBe('Tema: Coala');
});
