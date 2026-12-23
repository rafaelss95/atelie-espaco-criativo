import { expect, test } from 'vitest';
import {
  copy,
  currencyAmount,
  feedbackDetails,
  feedbackRatingAriaLabel,
  instagramHandleAriaLabel,
  labelOrderGreeting,
  labelOrderLink,
  labelOrderName,
  labelOrderNotes,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPageTitle,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSize,
  schoolLabelSizedUnits,
  schoolLabelStickerCount,
  schoolLabelTheme,
  schoolLabelTotal,
} from '#source/copy.ts';
import { SITE_ADDRESS } from '#source/store.ts';

const FEEDBACK_PIECE_COUNT = 30;
const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;
const PAIR = 2;
const RATING = 4;
const SEVERAL = 5;

test('keeps the shopper facing copy in one module', () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(copy.pages.home.canonical).toBe(`${SITE_ADDRESS}/`);
  expect(Object.keys(copy.text).length).toBeGreaterThan(MINIMUM_COPY_KEY_COUNT);
});

test('writes the values into the feedbacks and the names of the links', () => {
  expect(feedbackDetails('Kit Safari', FEEDBACK_PIECE_COUNT, 'Aracaju/SE')).toBe(
    'Kit Safari • 30 peças • Aracaju/SE',
  );
  expect(feedbackRatingAriaLabel(RATING, SEVERAL)).toBe('4 de 5 estrelas');
  expect(instagramHandleAriaLabel('@loja', 'Instagram')).toBe('@loja, Instagram');
});

test('writes the values into the order', () => {
  expect(currencyAmount('2,50')).toBe('R$ 2,50');
  expect(labelOrderGreeting('Kit Básico')).toContain('Kit Básico');
  expect(labelOrderLink('https://loja')).toBe('Página do produto: https://loja');
  expect(labelOrderName('Ana')).toBe('Nome: Ana');
  expect(labelOrderNotes('Azul')).toBe('Observações: Azul');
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
