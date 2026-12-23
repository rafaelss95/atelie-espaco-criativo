import { expect, test } from 'vitest';
import { isStickerSize, stickerCount } from '#source/school-label-count.ts';
import {
  choicePrices,
  choiceText,
  firstPrice,
  schoolLabelOriginalPrice,
  schoolLabelPrice,
} from '#source/school-label-price.ts';
import { activeSchoolLabels } from '#source/school-labels.ts';

test('the school labels keep their prices', async () => {
  const labels = await activeSchoolLabels();
  const prices = labels.map((label) => [label.slug, schoolLabelPrice(label)]);
  expect(Object.fromEntries(prices)).toEqual({
    'adesivo-de-vinil': 'A partir de R$ 7,00',
    'cartela-avulsa': 'A partir de R$ 15,00',
    'cartela-avulsa-mista': 'A partir de R$ 18,00',
    chaveiro: 'R$ 8,00',
    'colecao-aluninhos': 'R$ 28,00',
    'kit-basico': 'R$ 32,90',
    'kit-completo': 'R$ 57,90',
    'kit-ideal': 'R$ 43,90',
    'kit-maternal': 'R$ 34,90',
  });
});

test('labels in the same category never share a color', async () => {
  const labels = await activeSchoolLabels();
  const colors = labels.map(({ category, tone }) => `${category} ${tone}`);
  expect(new Set(colors).size).toBe(colors.length);
});

test('every label crosses out the price it had before', async () => {
  const labels = await activeSchoolLabels();
  const prices = labels.map((label) => [label.slug, schoolLabelOriginalPrice(label)]);
  expect(Object.fromEntries(prices)).toEqual({
    'adesivo-de-vinil': 'R$ 7,90',
    'cartela-avulsa': 'R$ 16,50',
    'cartela-avulsa-mista': 'R$ 19,90',
    chaveiro: 'R$ 8,90',
    'colecao-aluninhos': 'R$ 30,90',
    'kit-basico': 'R$ 36,50',
    'kit-completo': 'R$ 63,90',
    'kit-ideal': 'R$ 48,50',
    'kit-maternal': 'R$ 38,50',
  });
});

test('a label shows an original price only when it has one', async () => {
  const [label] = await activeSchoolLabels();
  expect.assert(label != null);
  expect(schoolLabelOriginalPrice({ ...label, originalPriceInReais: null })).toBeNull();
  expect(schoolLabelOriginalPrice({ ...label, originalPriceInReais: 40 })).toBe('R$ 40,00');
});

test('a choice shows its price only when it has one', async () => {
  expect(choiceText({ label: '5 unidades', priceInReais: 14 })).toBe('5 unidades R$ 14,00');
  expect(choicePrices({ label: '5 unidades', priceInReais: 14 })).toEqual({
    originalPrice: null,
    price: 'R$ 14,00',
  });
  expect(
    choicePrices({ label: '5 unidades', originalPriceInReais: 15.5, priceInReais: 14 }),
  ).toEqual({ originalPrice: 'R$ 15,50', price: 'R$ 14,00' });
  expect(choicePrices({ label: '8 unidades', mark: 'G' })).toBeNull();
  expect(choiceText({ label: '8 unidades', mark: 'G' })).toBe('8 unidades, tamanho G');
  expect(choiceText({ label: '8 unidades' })).toBe('8 unidades');
  const labels = await activeSchoolLabels();
  const sheet = labels.find(({ slug }) => slug === 'cartela-avulsa');
  expect(sheet?.options.map(({ kind }) => kind)).toEqual(['material', 'size']);
});

test('a kit lists the three sizes and a keychain lists none', async () => {
  const labels = await activeSchoolLabels();
  const sizeCounts = labels.map((label) => [
    label.slug,
    label.items.filter((item) => isStickerSize(item)).length,
  ]);
  expect(Object.fromEntries(sizeCounts)).toMatchObject({ chaveiro: 0, 'kit-ideal': 3 });
});

test('a label adds up its sizes only when they come together', async () => {
  const labels = await activeSchoolLabels();
  const counts = labels.map((label) => [label.slug, stickerCount(label)]);
  expect(Object.fromEntries(counts)).toEqual({
    'adesivo-de-vinil': 0,
    'cartela-avulsa': 0,
    'cartela-avulsa-mista': 18,
    chaveiro: 0,
    'colecao-aluninhos': 0,
    'kit-basico': 53,
    'kit-completo': 112,
    'kit-ideal': 74,
    'kit-maternal': 34,
  });
});

test('a label without a known material leaves it out', async () => {
  const labels = await activeSchoolLabels();
  const materials = labels.map((label) => [label.slug, label.material]);
  expect(Object.fromEntries(materials)).toEqual({
    'adesivo-de-vinil': 'Vinil lavável',
    'cartela-avulsa': 'Papel fotográfico gloss ou vinil lavável',
    'cartela-avulsa-mista': 'Papel fotográfico gloss ou vinil lavável',
    chaveiro: 'Acrílico',
    'colecao-aluninhos': null,
    'kit-basico': 'Papel fotográfico gloss',
    'kit-completo': 'Papel fotográfico gloss',
    'kit-ideal': 'Papel fotográfico gloss',
    'kit-maternal': 'Todo em vinil lavável',
  });
});

test('the page of a label opens with its first price', async () => {
  const labels = await activeSchoolLabels();
  const sheet = labels.find(({ slug }) => slug === 'cartela-avulsa');
  expect.assert(sheet != null);
  expect(firstPrice(sheet)).toBe('R$ 15,00');
});
