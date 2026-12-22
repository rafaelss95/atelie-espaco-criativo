import { expect, test } from 'vitest';
import {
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
  copy,
  couponAppliedMessage,
  couponDiscountOffer,
  couponDiscountPercentage,
  currencyAmount,
  faqStudioLocationAnswer,
  feedbackDetails,
  feedbackRatingAriaLabel,
  instagramHandleAriaLabel,
  openCartWithCountAriaLabel,
  perPiecePrice,
  pieceCount,
  productOrderLink,
  productOrderNotes,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelPageTitle,
  schoolLabelPrice,
  schoolLabelMaterial,
  schoolLabelQuantity,
  schoolLabelSize,
  schoolLabelSizedUnits,
  schoolLabelStickerCount,
  schoolLabelTotal,
  schoolLabelTheme,
  shareKitGreeting,
  totalForQuantityLabel,
  whatsappFormLine,
} from '#source/copy.ts';

const DISCOUNT_PERCENTAGE = 10;
const FEEDBACK_PIECE_COUNT = 30;
const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;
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
});

test('writes the address of the studio into its answer', () => {
  expect(faqStudioLocationAnswer('10')).toContain('Avenida Tancredo Neves, 10, Ponto Novo');
});

test('writes the values into the examples and hints of the forms', () => {
  expect(agePlaceholderExample(1)).toBe('Ex.: 1 ano');
});

test('names the details of a school label', () => {
  expect(schoolLabelStickerCount(1)).toBe('1 etiqueta');
  expect(schoolLabelStickerCount(PAIR)).toBe('2 etiquetas');
  expect(schoolLabelTotal(PAIR)).toBe('2 etiquetas no total');
  expect(schoolLabelClass('Jardim')).toBe('Turma: Jardim');
  expect(schoolLabelPageTitle('Kit')).toContain('Kit | ');
  expect(schoolLabelPrice('R$ 8,00')).toBe('Valor: R$ 8,00');
  expect(schoolLabelMaterial('Vinil lavável')).toBe('Material: Vinil lavável');
  expect(schoolLabelQuantity('2 unidades')).toBe('Quantidade: 2 unidades');
  expect(schoolLabelSize('G')).toBe('Tamanho G');
  expect(schoolLabelSizedUnits('8 unidades', 'G')).toBe('8 unidades, tamanho G');
  expect(schoolLabelTheme('Coala')).toBe('Tema: Coala');
});
