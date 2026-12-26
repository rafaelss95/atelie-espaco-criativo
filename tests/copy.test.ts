import { expect, test } from 'vitest';
import {
  copy,
  feedbackDetails,
  feedbackRatingAriaLabel,
  labelOrderGreeting,
  labelOrderLink,
  labelOrderName,
  labelOrderNotes,
  labelOrderStudent,
  labelOrderTotal,
  labelUsesNote,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPageTitle,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSizedUnits,
  schoolLabelStickerCount,
  schoolLabelTheme,
  schoolLabelTotal,
  studentPrice,
} from '#source/copy';
import { shop } from '#source/shop';

const PAIR = 2;
const RATING = 4;
const SEVERAL = 5;

test('the home page has the address of the shop', () => {
  expect(copy.pages.home.canonical).toBe(`${shop.website}/`);
});

test('writes the values into the feedbacks', () => {
  expect(feedbackDetails('Kit Ideal', 'Aracaju/SE')).toBe('Kit Ideal • Aracaju/SE');
  expect(feedbackRatingAriaLabel(RATING, SEVERAL)).toBe('4 de 5 estrelas');
});

test('writes the values into the order', () => {
  expect(labelOrderGreeting('Kit Básico')).toContain('Kit Básico');
  expect(labelOrderLink('https://loja')).toBe('Página do produto: https://loja');
  expect(labelOrderName('Ana')).toBe('Nome: Ana');
  expect(labelOrderNotes('Azul')).toBe('Observações: Azul');
});

test('writes the extra into the pages and the order', () => {
  expect(studentPrice('R$ 28,00')).toBe('+ R$ 28,00');
  expect(labelOrderStudent('Aluninho')).toBe('Adicional: Aluninho');
  expect(labelOrderTotal('R$ 43,00')).toBe('Total: R$ 43,00');
});

test('tells that the art on the desk is an example', () => {
  expect(labelUsesNote('')).toBe(
    'Esta imagem é ilustrativa. A arte do pedido segue o tema escolhido e só é produzida depois de sua aprovação.',
  );
  expect(labelUsesNote('Coala')).toContain('A arte do pedido segue o tema "Coala" e');
  expect(labelUsesNote('Patrulha Canina')).toContain('segue o tema "Patrulha Canina" e');
  expect(labelUsesNote('PATRULHA CANINA')).toBe(labelUsesNote(''));
  expect(labelUsesNote('Princesas da floresta')).toBe(labelUsesNote(''));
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
  expect(schoolLabelSizedUnits('8 unidades', 'G')).toBe('8 unidades, tamanho G');
  expect(schoolLabelTheme('Coala')).toBe('Tema: Coala');
});
