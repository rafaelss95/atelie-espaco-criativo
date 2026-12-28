import { expect, test } from 'vitest';
import {
  copy,
  feedbackDetails,
  feedbackPlace,
  feedbackRatingAriaLabel,
  labelOrderGreeting,
  labelOrderLink,
  labelOrderName,
  labelOrderNotes,
  labelOrderStudent,
  labelOrderTotal,
  labelPhotoCount,
  labelPhotoTitle,
  labelUsesNote,
  productionTimeAnswer,
  productionTimeDetail,
  productionTimeNote,
  productionTimePromise,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPageTitle,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSchool,
  schoolLabelSizedUnits,
  schoolLabelStickerCount,
  schoolLabelTheme,
  schoolLabelTotal,
  studentPrice,
} from '#source/copy';
import { shop } from '#source/shop';

const differentTimes = { longest: 5, shortest: 3 };
const equalTimes = { longest: 3, shortest: 3 };
const oneDay = { longest: 1, shortest: 1 };
const PAIR = 2;
const RATING = 4;
const SEVERAL = 5;

test('the home page has the address of the shop', () => {
  expect(copy.pages.home.canonical).toBe(`${shop.website}/`);
});

test('writes the values into the feedbacks', () => {
  expect(feedbackDetails('Kit Ideal', 'Aracaju/SE')).toBe('Kit Ideal • Aracaju/SE');
  expect(feedbackPlace('Aracaju', 'SE')).toBe('Aracaju/SE');
  expect(feedbackRatingAriaLabel(RATING, SEVERAL)).toBe('4 de 5 estrelas');
});

test('leaves out of a feedback what the shop does not know', () => {
  expect(feedbackDetails('Kit Ideal', null)).toBe('Kit Ideal');
  expect(feedbackDetails(null, 'Aracaju/SE')).toBe('Aracaju/SE');
  expect(feedbackDetails(null, null)).toBe('');
  expect(feedbackPlace('Aracaju', null)).toBeNull();
  expect(feedbackPlace(null, 'SE')).toBeNull();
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

test('counts the photos of an item from one and names the use of each', () => {
  expect(labelPhotoCount(0, SEVERAL)).toBe('1/5');
  expect(labelPhotoTitle('X', '1x2 cm')).toBe('X, 1x2 cm');
});

test('tells that the art on a photo of a use is an example', () => {
  expect(labelUsesNote('')).toBe(
    'Esta imagem é ilustrativa. A arte do pedido segue o tema escolhido e só é produzida depois de sua aprovação.',
  );
  expect(labelUsesNote('Coala')).toContain('A arte do pedido segue o tema "Coala" e');
  expect(labelUsesNote('Patrulha Canina')).toContain('segue o tema "Patrulha Canina" e');
  expect(labelUsesNote('PATRULHA CANINA')).toBe(labelUsesNote(''));
  expect(labelUsesNote('Princesas da floresta')).toBe(labelUsesNote(''));
});

test('tells one production time when every label takes the same', () => {
  expect(productionTimeAnswer(equalTimes)).toBe(
    'São 3 dias úteis, contados a partir do dia seguinte ao pagamento. Depois combinamos pelo WhatsApp a entrega ou a retirada.',
  );
  expect(productionTimeDetail(equalTimes)).toBe('Produzimos tudo com cuidado em 3 dias úteis.');
  expect(productionTimePromise(equalTimes)).toBe('Produção em 3 dias úteis');
});

test('tells the shortest and the longest production time when the labels differ', () => {
  expect(productionTimeAnswer(differentTimes)).toBe(
    'São 3 a 5 dias úteis, conforme o item, contados a partir do dia seguinte ao pagamento. Depois combinamos pelo WhatsApp a entrega ou a retirada.',
  );
  expect(productionTimeDetail(differentTimes)).toBe(
    'Produzimos tudo com cuidado em 3 a 5 dias úteis.',
  );
  expect(productionTimePromise(differentTimes)).toBe('Produção em 3 a 5 dias úteis');
});

test('tells a production time of one day in the singular', () => {
  expect(productionTimeAnswer(oneDay)).toContain('É 1 dia útil, contado a partir do dia seguinte');
  expect(productionTimeDetail(oneDay)).toBe('Produzimos tudo com cuidado em 1 dia útil.');
  expect(productionTimeNote(1)).toBe(
    'O prazo de produção é de 1 dia útil, contado a partir do dia seguinte ao pagamento.',
  );
  expect(productionTimePromise(oneDay)).toBe('Produção em 1 dia útil');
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
  expect(schoolLabelSchool('Colégio Sol')).toBe('Escola: Colégio Sol');
  expect(schoolLabelSizedUnits('8 unidades', 'G')).toBe('8 unidades, tamanho G');
  expect(schoolLabelTheme('Coala')).toBe('Tema: Coala');
});
