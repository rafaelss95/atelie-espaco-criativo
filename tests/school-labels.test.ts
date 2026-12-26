import { expect, test } from 'vitest';
import { isStickerSize, stickerCount } from '#source/school-label-count';
import { SchoolLabelMaterialKind } from '#source/school-label-material-kind';
import {
  choicePrice,
  choiceText,
  firstPrice,
  hasPricedChoice,
  schoolLabelOriginalPrice,
} from '#source/school-label-price';
import { activeSchoolLabels } from '#source/school-labels';

test('the school labels keep their prices', async () => {
  const labels = await activeSchoolLabels();
  const prices = labels.map((label) => [label.slug, firstPrice(label)]);
  expect(Object.fromEntries(prices)).toStrictEqual({
    'adesivo-de-vinil': 'R$ 7,00',
    'cartela-avulsa': 'R$ 15,00',
    'cartela-avulsa-mista': 'R$ 18,00',
    chaveiro: 'R$ 8,00',
    'kit-basico': 'R$ 32,90',
    'kit-completo': 'R$ 57,90',
    'kit-ideal': 'R$ 43,90',
    'kit-maternal': 'R$ 34,90',
  });
});

test('only the sticker and the sheets have a choice that changes the price', async () => {
  const labels = await activeSchoolLabels();
  const priced = labels.filter(({ options }) => hasPricedChoice(options));
  expect(priced.map(({ slug }) => slug)).toStrictEqual([
    'adesivo-de-vinil',
    'cartela-avulsa',
    'cartela-avulsa-mista',
  ]);
});

test('labels in the same category never share a color', async () => {
  const labels = await activeSchoolLabels();
  const colors = labels.map(({ category, tone }) => `${category} ${tone}`);
  expect(new Set(colors).size).toBe(colors.length);
});

test('every label crosses out the price it had before', async () => {
  const labels = await activeSchoolLabels();
  const prices = labels.map((label) => [label.slug, schoolLabelOriginalPrice(label)]);
  expect(Object.fromEntries(prices)).toStrictEqual({
    'adesivo-de-vinil': 'R$ 7,90',
    'cartela-avulsa': 'R$ 16,50',
    'cartela-avulsa-mista': 'R$ 19,90',
    chaveiro: 'R$ 8,90',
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

test('a choice shows its price only when it has one', () => {
  expect(choiceText({ label: '5 unidades', priceInReais: 14 })).toBe('5 unidades R$ 14,00');
  expect(choicePrice({ label: '5 unidades', priceInReais: 14 })).toBe('R$ 14,00');
  expect(choicePrice({ label: '8 unidades', mark: 'G' })).toBeNull();
  expect(choiceText({ label: '8 unidades', mark: 'G' })).toBe('8 unidades, tamanho G');
  expect(choiceText({ label: '8 unidades' })).toBe('8 unidades');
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
  expect(Object.fromEntries(counts)).toStrictEqual({
    'adesivo-de-vinil': 0,
    'cartela-avulsa': 0,
    'cartela-avulsa-mista': 18,
    chaveiro: 0,
    'kit-basico': 53,
    'kit-completo': 112,
    'kit-ideal': 74,
    'kit-maternal': 34,
  });
});

test('a label has a kind of material unless the shopper chooses it', async () => {
  const labels = await activeSchoolLabels();
  const kinds = labels.map(({ materialKind, slug }) => [slug, materialKind]);
  expect(Object.fromEntries(kinds)).toStrictEqual({
    'adesivo-de-vinil': SchoolLabelMaterialKind.VINYL,
    'cartela-avulsa': null,
    'cartela-avulsa-mista': null,
    chaveiro: SchoolLabelMaterialKind.ACRYLIC,
    'kit-basico': SchoolLabelMaterialKind.PAPER,
    'kit-completo': SchoolLabelMaterialKind.PAPER,
    'kit-ideal': SchoolLabelMaterialKind.PAPER,
    'kit-maternal': SchoolLabelMaterialKind.VINYL,
  });
});

test('every label tells its material and what it is for', async () => {
  const labels = await activeSchoolLabels();
  const materials = labels.map((label) => [label.slug, [label.material, label.materialUse]]);
  expect(Object.fromEntries(materials)).toStrictEqual({
    'adesivo-de-vinil': ['Vinil lavável, 4x4 cm', 'Ideal para copos, garrafas e vasilhas'],
    'cartela-avulsa': ['Papel fotográfico ou vinil lavável', 'Escolha o material e o tamanho'],
    'cartela-avulsa-mista': [
      'Papel fotográfico ou vinil lavável',
      'P, M e G juntos na mesma cartela',
    ],
    chaveiro: ['Quadrado em acrílico, 4x4 cm', 'Ideal para estojos, lancheiras e mochilas'],
    'kit-basico': ['Papel fotográfico gloss', 'Ideal para itens não laváveis'],
    'kit-completo': ['Papel fotográfico gloss', 'Ideal para itens não laváveis'],
    'kit-ideal': ['Papel fotográfico gloss', 'Ideal para itens não laváveis'],
    'kit-maternal': ['Todo em vinil lavável', 'Ideal para itens laváveis'],
  });
});
